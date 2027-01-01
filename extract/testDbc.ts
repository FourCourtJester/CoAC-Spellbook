/** Test helpers: client DBC files built in memory. */

/**
 * A DBC file of `fields` columns: numbers as they are, strings into the string block. `first` is the
 * text at offset 0, which fields not given point to; '' stays the empty string either way.
 */
export function makeDbc(fields: number, rows: Record<number, number | string>[], first = ''): Buffer {
  const strings = [first]
  let size = Buffer.byteLength(first) + 1
  const offsets = new Map<string, number>([[first, 0]])
  const offset = (s: string) => {
    if (!offsets.has(s)) {
      offsets.set(s, size)
      strings.push(s)
      size += Buffer.byteLength(s) + 1
    }
    return offsets.get(s)!
  }
  const body = Buffer.alloc(rows.length * fields * 4)
  rows.forEach((row, r) => {
    for (let f = 0; f < fields; f++) {
      const v = row[f] ?? 0
      body.writeInt32LE(typeof v === 'string' ? offset(v) : v, (r * fields + f) * 4)
    }
  })
  const block = Buffer.from(strings.map((s) => s + '\0').join(''))
  const header = Buffer.alloc(20)
  header.write('WDBC', 0)
  header.writeUInt32LE(rows.length, 4)
  header.writeUInt32LE(fields, 8)
  header.writeUInt32LE(fields * 4, 12)
  header.writeUInt32LE(block.length, 16)
  return Buffer.concat([header, body, block])
}

/** A float as the int32 a DBC stores it as, for makeDbc. */
export function floatBits(f: number): number {
  const b = Buffer.alloc(4)
  b.writeFloatLE(f)
  return b.readInt32LE()
}

/**
 * CharacterAdvancement's tree position for makeDbc: two floats, column then row, starting two bytes
 * into field 99, so they straddle fields 99 to 101.
 */
export function treePositionFields(row: number, column: number): Record<number, number> {
  const c = floatBits(column) >>> 0
  const r = floatBits(row) >>> 0
  return { 99: ((c & 0xffff) << 16) | 0, 100: (((r & 0xffff) << 16) | (c >>> 16)) | 0, 101: r >>> 16 }
}

/**
 * uint32s written from a byte offset into the record, as makeDbc fields, for the CharacterAdvancement
 * fields that aren't 4-byte aligned.
 */
export function uintsAtByte(byte: number, values: number[]): Record<number, number> {
  const first = Math.floor(byte / 4)
  const region = Buffer.alloc(Math.ceil((byte + values.length * 4) / 4) * 4 - first * 4)
  values.forEach((v, i) => region.writeUInt32LE(v, byte - first * 4 + i * 4))
  const out: Record<number, number> = {}
  for (let f = 0; f < region.length / 4; f++) out[first + f] = region.readInt32LE(f * 4)
  return out
}
