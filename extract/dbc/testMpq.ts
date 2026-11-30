/**
 * Writes minimal MPQ archives (format version 1, uncompressed files) for tests, so the extraction
 * can be exercised through StormLib without a game client.
 */

const cryptTable = (() => {
  const table = new Uint32Array(0x500)
  let seed = 0x00100001
  for (let i = 0; i < 0x100; i++) {
    for (let j = 0, index = i; j < 5; j++, index += 0x100) {
      seed = (seed * 125 + 3) % 0x2aaaab
      const high = (seed & 0xffff) << 16
      seed = (seed * 125 + 3) % 0x2aaaab
      table[index] = (high | (seed & 0xffff)) >>> 0
    }
  }
  return table
})()

function hashString(name: string, type: number): number {
  let seed1 = 0x7fed7fed
  let seed2 = 0xeeeeeeee
  for (const c of name.toUpperCase().replace(/\//g, '\\')) {
    const ch = c.charCodeAt(0)
    seed1 = (cryptTable[type * 0x100 + ch]! ^ ((seed1 + seed2) >>> 0)) >>> 0
    seed2 = (ch + seed1 + seed2 + ((seed2 << 5) >>> 0) + 3) >>> 0
  }
  return seed1
}

function encrypt(data: Uint32Array, key: number): void {
  let seed = 0xeeeeeeee
  for (let i = 0; i < data.length; i++) {
    seed = (seed + cryptTable[0x400 + (key & 0xff)]!) >>> 0
    const plain = data[i]!
    data[i] = (plain ^ ((key + seed) >>> 0)) >>> 0
    key = ((((~key << 0x15) >>> 0) + 0x11111111) | (key >>> 0x0b)) >>> 0
    seed = (plain + seed + ((seed << 5) >>> 0) + 3) >>> 0
  }
}

const FILE_EXISTS = 0x80000000
const FILE_SINGLE_UNIT = 0x01000000

/** Builds an MPQ holding `files` (internal name -> contents), stored uncompressed. */
export function buildMpq(files: Record<string, Uint8Array | string>): Buffer {
  const entries = Object.entries(files).map(([name, data]) => ({
    name,
    data: typeof data === 'string' ? Buffer.from(data) : Buffer.from(data),
  }))
  const hashSize = 16
  const headerSize = 32
  let offset = headerSize
  const blocks = entries.map((e) => {
    const block = { pos: offset, size: e.data.length }
    offset += e.data.length
    return block
  })
  const hashTablePos = offset
  const blockTablePos = hashTablePos + hashSize * 16
  const archiveSize = blockTablePos + entries.length * 16

  const hashTable = new Uint32Array(hashSize * 4).fill(0xffffffff)
  entries.forEach((e, blockIndex) => {
    let slot = hashString(e.name, 0) % hashSize
    while (hashTable[slot * 4 + 3] !== 0xffffffff) slot = (slot + 1) % hashSize
    hashTable[slot * 4] = hashString(e.name, 1)
    hashTable[slot * 4 + 1] = hashString(e.name, 2)
    hashTable[slot * 4 + 2] = 0 // locale 0, platform 0
    hashTable[slot * 4 + 3] = blockIndex
  })
  const blockTable = new Uint32Array(entries.length * 4)
  blocks.forEach((b, i) => {
    blockTable.set([b.pos, b.size, b.size, (FILE_EXISTS | FILE_SINGLE_UNIT) >>> 0], i * 4)
  })
  encrypt(hashTable, hashString('(hash table)', 3))
  encrypt(blockTable, hashString('(block table)', 3))

  const header = Buffer.alloc(headerSize)
  header.write('MPQ\x1a', 0, 'latin1')
  header.writeUInt32LE(headerSize, 4)
  header.writeUInt32LE(archiveSize, 8)
  header.writeUInt16LE(0, 12) // format version 1
  header.writeUInt16LE(3, 14) // sector size 4096
  header.writeUInt32LE(hashTablePos, 16)
  header.writeUInt32LE(blockTablePos, 20)
  header.writeUInt32LE(hashSize, 24)
  header.writeUInt32LE(entries.length, 28)

  return Buffer.concat([
    header,
    ...entries.map((e) => e.data),
    Buffer.from(hashTable.buffer),
    Buffer.from(blockTable.buffer),
  ])
}
