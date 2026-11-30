import { StringDecoder } from 'node:string_decoder'
import yauzl from 'yauzl'
import { SqlDumpParser, type SqlValue } from './sqlParser.ts'

export type Row = Record<string, SqlValue>

/**
 * Read access to a world-database archive: a zip holding one `<table>.sql` dump per table.
 */
export class DumpArchive {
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

    const stream = await new Promise<NodeJS.ReadableStream>((resolve, reject) =>
      this.zip.openReadStream(entry, (err, s) => (err ? reject(err) : resolve(s))),
    )
    const decoder = new StringDecoder('utf8')
    for await (const chunk of stream) {
      parser.write(decoder.write(chunk as Buffer))
    }
    parser.write(decoder.end())
    parser.end()
    return { columns, rows }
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
