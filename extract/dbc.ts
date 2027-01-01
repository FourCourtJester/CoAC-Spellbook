import { readFileSync } from 'node:fs'

/**
 * Reader for the 3.3.5 client's WDBC files (DBFilesClient/*.dbc).
 *
 * Layout: a 20-byte header (magic "WDBC", record count, field count, record size, string block
 * size), then fixed-size records of 4-byte fields, then a block of null-terminated strings that
 * string fields point into by offset. Field positions for each file come from the server's
 * src/server/shared/DataStores/DBCStructure.h.
 */
export class DbcFile {
  readonly records: number
  readonly fields: number
  readonly recordSize: number
  private readonly buf: Buffer
  private readonly stringsStart: number
  private readonly stringCache = new Map<number, string>()

  constructor(buf: Buffer, name = 'DBC') {
    if (buf.length < 20 || buf.toString('latin1', 0, 4) !== 'WDBC') throw new Error(`${name} is not a WDBC file`)
    this.buf = buf
    this.records = buf.readUInt32LE(4)
    this.fields = buf.readUInt32LE(8)
    this.recordSize = buf.readUInt32LE(12)
    const stringBlockSize = buf.readUInt32LE(16)
    this.stringsStart = 20 + this.records * this.recordSize
    if (this.stringsStart + stringBlockSize !== buf.length) {
      throw new Error(`${name} is truncated or has an unexpected layout`)
    }
  }

  static read(path: string): DbcFile {
    return new DbcFile(readFileSync(path), path)
  }

  private offset(row: number, field: number): number {
    if (field >= this.fields) throw new Error(`Field ${field} is out of range (${this.fields} fields)`)
    return 20 + row * this.recordSize + field * 4
  }

  uint(row: number, field: number): number {
    return this.buf.readUInt32LE(this.offset(row, field))
  }

  int(row: number, field: number): number {
    return this.buf.readInt32LE(this.offset(row, field))
  }

  float(row: number, field: number): number {
    return this.buf.readFloatLE(this.offset(row, field))
  }

  /**
   * A float at a byte offset into the record, for the few files whose fields aren't all 4-byte
   * aligned. Undefined past the end of the record.
   */
  floatAt(row: number, byte: number): number | undefined {
    if (byte < 0 || byte + 4 > this.recordSize) return undefined
    return this.buf.readFloatLE(20 + row * this.recordSize + byte)
  }

  /** A uint at a byte offset into the record, like floatAt. */
  uintAt(row: number, byte: number): number | undefined {
    if (byte < 0 || byte + 4 > this.recordSize) return undefined
    return this.buf.readUInt32LE(20 + row * this.recordSize + byte)
  }

  string(row: number, field: number): string {
    const at = this.uint(row, field)
    const cached = this.stringCache.get(at)
    if (cached !== undefined) return cached
    const start = this.stringsStart + at
    const end = this.buf.indexOf(0, start)
    const value = this.buf.toString('utf8', start, end)
    this.stringCache.set(at, value)
    return value
  }

  /**
   * A copy with some rows changed: by ID (field 0), the fields to set, a number as the field's 32
   * bits and a string as text. An ID the file lacks gets a new row, zero in the fields not given: give
   * its text fields too, as offset 0 isn't the empty string in every file.
   */
  withRows(changes: ReadonlyMap<number, ReadonlyMap<number, number | string>>): DbcFile {
    const index = this.index()
    const added = [...changes.keys()].filter((id) => !index.has(id))
    const rowsEnd = 20 + this.records * this.recordSize
    const rows = Buffer.concat([this.buf.subarray(0, rowsEnd), Buffer.alloc(added.length * this.recordSize)])
    added.forEach((id, i) => {
      index.set(id, this.records + i)
      rows.writeUInt32LE(id, rowsEnd + i * this.recordSize)
    })
    const strings = this.buf.subarray(this.stringsStart)
    const newStrings: Buffer[] = []
    // Empty text gets a string of its own: CoA's Spell.dbc has "UPDATE YOUR CLIENT!" at offset 0.
    const offsets = new Map<string, number>()
    let end = strings.length
    const textAt = (text: string): number => {
      let at = offsets.get(text)
      if (at === undefined) {
        const bytes = Buffer.from(text + '\0')
        offsets.set(text, (at = end))
        newStrings.push(bytes)
        end += bytes.length
      }
      return at
    }
    for (const [id, fields] of changes) {
      for (const [field, value] of fields) {
        rows.writeUInt32LE(typeof value === 'string' ? textAt(value) : value >>> 0, this.offset(index.get(id)!, field))
      }
    }
    rows.writeUInt32LE(this.records + added.length, 4)
    rows.writeUInt32LE(end, 16)
    return new DbcFile(Buffer.concat([rows, strings, ...newStrings]))
  }

  /** Maps the ID in field 0 to its row number. */
  index(): Map<number, number> {
    const out = new Map<number, number>()
    for (let row = 0; row < this.records; row++) out.set(this.uint(row, 0), row)
    return out
  }
}
