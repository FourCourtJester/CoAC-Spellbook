import { describe, expect, it } from 'vitest'
import { DbcFile } from './dbc.ts'

/** Builds a WDBC file with two-field records: an ID and a string. */
function makeDbc(rows: [number, string][]): Buffer {
  const strings: Buffer[] = [Buffer.from([0])]
  let size = 1
  const offsets = rows.map(([, s]) => {
    const at = size
    const b = Buffer.from(`${s}\0`, 'utf8')
    strings.push(b)
    size += b.length
    return at
  })
  const header = Buffer.alloc(20)
  header.write('WDBC', 0, 'latin1')
  header.writeUInt32LE(rows.length, 4)
  header.writeUInt32LE(2, 8)
  header.writeUInt32LE(8, 12)
  header.writeUInt32LE(size, 16)
  const records = Buffer.alloc(rows.length * 8)
  rows.forEach(([id], i) => {
    records.writeUInt32LE(id, i * 8)
    records.writeUInt32LE(offsets[i]!, i * 8 + 4)
  })
  return Buffer.concat([header, records, ...strings])
}

describe('DbcFile', () => {
  it('reads numbers and strings', () => {
    const dbc = new DbcFile(makeDbc([[7, 'of the Bear'], [9, 'Spell Power']]))
    expect(dbc.records).toBe(2)
    expect(dbc.uint(1, 0)).toBe(9)
    expect(dbc.string(0, 1)).toBe('of the Bear')
    expect(dbc.index()).toEqual(new Map([[7, 0], [9, 1]]))
  })

  it('rejects files that are not WDBC or are truncated', () => {
    expect(() => new DbcFile(Buffer.from('nope'))).toThrow(/not a WDBC/)
    const good = makeDbc([[1, 'x']])
    expect(() => new DbcFile(good.subarray(0, good.length - 1))).toThrow(/truncated/)
  })
})
