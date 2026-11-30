import { createReadStream, existsSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { StringDecoder } from 'node:string_decoder'
import yauzl from 'yauzl'
import { SqlDumpParser, type SqlValue } from './sqlParser.ts'

export type Row = Record<string, SqlValue>

/** Read access to a set of table dumps, one `<table>.sql` per table. */
export interface TableSource {
  has(table: string): boolean
  readTable(table: string, onRow: (row: Row) => void): Promise<{ columns: string[]; rows: number }>
  loadTable(table: string): Promise<Row[]>
  close(): void
}

/** Parses one table dump stream, calling `onRow` with each row keyed by column name. */
async function parseDump(
  table: string,
  stream: NodeJS.ReadableStream,
  onRow: (row: Row) => void,
): Promise<{ columns: string[]; rows: number }> {
  let columns: string[] = []
  let rows = 0
  const parser = new SqlDumpParser({
    onColumns: (cols) => {
      columns = cols
    },
    onRow: (values) => {
      if (values.length !== columns.length) {
        throw new Error(
          `${table}: row ${rows + 1} has ${values.length} values, expected ${columns.length}`,
        )
      }
      const row: Row = {}
      for (let i = 0; i < columns.length; i++) row[columns[i]!] = values[i]!
      rows++
      onRow(row)
    },
  })
  const decoder = new StringDecoder('utf8')
  for await (const chunk of stream) {
    parser.write(decoder.write(chunk as Buffer))
  }
  parser.write(decoder.end())
  parser.end()
  return { columns, rows }
}

/** Table dumps in a directory, as written by scripts/build-db.ts. */
export class DumpDirectory implements TableSource {
  constructor(private readonly dir: string) {
    if (!existsSync(dir)) throw new Error(`${dir} does not exist`)
  }

  tables(): string[] {
    return readdirSync(this.dir)
      .filter((f) => f.endsWith('.sql'))
      .map((f) => f.slice(0, -4))
      .sort()
  }

  has(table: string): boolean {
    return existsSync(join(this.dir, `${table}.sql`))
  }

  readTable(table: string, onRow: (row: Row) => void) {
    if (!this.has(table)) throw new Error(`Table ${table} is not in ${this.dir}`)
    return parseDump(table, createReadStream(join(this.dir, `${table}.sql`)), onRow)
  }

  async loadTable(table: string): Promise<Row[]> {
    const out: Row[] = []
    await this.readTable(table, (r) => out.push(r))
    return out
  }

  close(): void {}
}

/**
 * Read access to a world-database archive: a zip holding one `<table>.sql` dump per table.
 */
export class DumpArchive implements TableSource {
  private constructor(
    private readonly zip: yauzl.ZipFile,
    private readonly entries: Map<string, yauzl.Entry>,
  ) {}

  static async open(path: string): Promise<DumpArchive> {
    const zip = await new Promise<yauzl.ZipFile>((resolve, reject) =>
      yauzl.open(path, { lazyEntries: true, autoClose: false }, (err, z) =>
        err ? reject(err) : resolve(z),
      ),
    )
    const entries = new Map<string, yauzl.Entry>()
    await new Promise<void>((resolve, reject) => {
      zip.on('entry', (entry: yauzl.Entry) => {
        const m = /^(?:.*\/)?([^/]+)\.sql$/.exec(entry.fileName)
        if (m) entries.set(m[1]!, entry)
        zip.readEntry()
      })
      zip.on('end', () => resolve())
      zip.on('error', reject)
      zip.readEntry()
    })
    return new DumpArchive(zip, entries)
  }

  tables(): string[] {
    return [...this.entries.keys()].sort()
  }

  has(table: string): boolean {
    return this.entries.has(table)
  }

  /**
   * Streams every row of a table to `onRow`. Rows are plain objects keyed by column name.
   * Returns the column list and row count.
   */
  async readTable(
    table: string,
    onRow: (row: Row) => void,
  ): Promise<{ columns: string[]; rows: number }> {
    const entry = this.entries.get(table)
    if (!entry) throw new Error(`Table ${table} is not in the archive`)
    const stream = await new Promise<NodeJS.ReadableStream>((resolve, reject) =>
      this.zip.openReadStream(entry, (err, s) => (err ? reject(err) : resolve(s))),
    )
    return parseDump(table, stream, onRow)
  }

  /** Reads a whole table into memory. Use only for small tables. */
  async loadTable(table: string): Promise<Row[]> {
    const out: Row[] = []
    await this.readTable(table, (r) => out.push(r))
    return out
  }

  close(): void {
    this.zip.close()
  }
}
