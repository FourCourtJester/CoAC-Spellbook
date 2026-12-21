/**
 * Encodes an image as a baseline JPEG (4:4:4, the standard tables): the talent trees' backgrounds,
 * which as PNGs would weigh several times as much. Transparent pixels are drawn over black.
 */
import type { Image } from './blp.ts'

/** The order coefficients are written in: ZIGZAG[i] is the i-th coefficient's place in the block. */
const ZIGZAG = [
  0, 1, 8, 16, 9, 2, 3, 10, 17, 24, 32, 25, 18, 11, 4, 5, 12, 19, 26, 33, 40, 48, 41, 34, 27, 20, 13, 6, 7, 14, 21, 28, 35, 42,
  49, 56, 57, 50, 43, 36, 29, 22, 15, 23, 30, 37, 44, 51, 58, 59, 52, 45, 38, 31, 39, 46, 53, 60, 61, 54, 47, 55, 62, 63,
]

const LUMA_QUANT = [
  16, 11, 10, 16, 24, 40, 51, 61, 12, 12, 14, 19, 26, 58, 60, 55, 14, 13, 16, 24, 40, 57, 69, 56, 14, 17, 22, 29, 51, 87, 80, 62,
  18, 22, 37, 56, 68, 109, 103, 77, 24, 35, 55, 64, 81, 104, 113, 92, 49, 64, 78, 87, 103, 121, 120, 101, 72, 92, 95, 98, 112,
  100, 103, 99,
]
const CHROMA_QUANT = [
  17, 18, 24, 47, 99, 99, 99, 99, 18, 21, 26, 66, 99, 99, 99, 99, 24, 26, 56, 99, 99, 99, 99, 99, 47, 66, 99, 99, 99, 99, 99, 99,
  ...Array<number>(32).fill(99),
]

interface HuffmanSpec {
  bits: number[]
  values: number[]
}

const range = (n: number) => Array.from({ length: n }, (_, i) => i)
const DC_LUMA: HuffmanSpec = { bits: [0, 1, 5, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0], values: range(12) }
const DC_CHROMA: HuffmanSpec = { bits: [0, 3, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0], values: range(12) }
// prettier-ignore
const AC_LUMA: HuffmanSpec = {
  bits: [0, 2, 1, 3, 3, 2, 4, 3, 5, 5, 4, 4, 0, 0, 1, 0x7d],
  values: [
    0x01, 0x02, 0x03, 0x00, 0x04, 0x11, 0x05, 0x12, 0x21, 0x31, 0x41, 0x06, 0x13, 0x51, 0x61, 0x07, 0x22, 0x71, 0x14, 0x32, 0x81,
    0x91, 0xa1, 0x08, 0x23, 0x42, 0xb1, 0xc1, 0x15, 0x52, 0xd1, 0xf0, 0x24, 0x33, 0x62, 0x72, 0x82, 0x09, 0x0a, 0x16, 0x17, 0x18,
    0x19, 0x1a, 0x25, 0x26, 0x27, 0x28, 0x29, 0x2a, 0x34, 0x35, 0x36, 0x37, 0x38, 0x39, 0x3a, 0x43, 0x44, 0x45, 0x46, 0x47, 0x48,
    0x49, 0x4a, 0x53, 0x54, 0x55, 0x56, 0x57, 0x58, 0x59, 0x5a, 0x63, 0x64, 0x65, 0x66, 0x67, 0x68, 0x69, 0x6a, 0x73, 0x74, 0x75,
    0x76, 0x77, 0x78, 0x79, 0x7a, 0x83, 0x84, 0x85, 0x86, 0x87, 0x88, 0x89, 0x8a, 0x92, 0x93, 0x94, 0x95, 0x96, 0x97, 0x98, 0x99,
    0x9a, 0xa2, 0xa3, 0xa4, 0xa5, 0xa6, 0xa7, 0xa8, 0xa9, 0xaa, 0xb2, 0xb3, 0xb4, 0xb5, 0xb6, 0xb7, 0xb8, 0xb9, 0xba, 0xc2, 0xc3,
    0xc4, 0xc5, 0xc6, 0xc7, 0xc8, 0xc9, 0xca, 0xd2, 0xd3, 0xd4, 0xd5, 0xd6, 0xd7, 0xd8, 0xd9, 0xda, 0xe1, 0xe2, 0xe3, 0xe4, 0xe5,
    0xe6, 0xe7, 0xe8, 0xe9, 0xea, 0xf1, 0xf2, 0xf3, 0xf4, 0xf5, 0xf6, 0xf7, 0xf8, 0xf9, 0xfa,
  ],
}
// prettier-ignore
const AC_CHROMA: HuffmanSpec = {
  bits: [0, 2, 1, 2, 4, 4, 3, 4, 7, 5, 4, 4, 0, 1, 2, 0x77],
  values: [
    0x00, 0x01, 0x02, 0x03, 0x11, 0x04, 0x05, 0x21, 0x31, 0x06, 0x12, 0x41, 0x51, 0x07, 0x61, 0x71, 0x13, 0x22, 0x32, 0x81, 0x08,
    0x14, 0x42, 0x91, 0xa1, 0xb1, 0xc1, 0x09, 0x23, 0x33, 0x52, 0xf0, 0x15, 0x62, 0x72, 0xd1, 0x0a, 0x16, 0x24, 0x34, 0xe1, 0x25,
    0xf1, 0x17, 0x18, 0x19, 0x1a, 0x26, 0x27, 0x28, 0x29, 0x2a, 0x35, 0x36, 0x37, 0x38, 0x39, 0x3a, 0x43, 0x44, 0x45, 0x46, 0x47,
    0x48, 0x49, 0x4a, 0x53, 0x54, 0x55, 0x56, 0x57, 0x58, 0x59, 0x5a, 0x63, 0x64, 0x65, 0x66, 0x67, 0x68, 0x69, 0x6a, 0x73, 0x74,
    0x75, 0x76, 0x77, 0x78, 0x79, 0x7a, 0x82, 0x83, 0x84, 0x85, 0x86, 0x87, 0x88, 0x89, 0x8a, 0x92, 0x93, 0x94, 0x95, 0x96, 0x97,
    0x98, 0x99, 0x9a, 0xa2, 0xa3, 0xa4, 0xa5, 0xa6, 0xa7, 0xa8, 0xa9, 0xaa, 0xb2, 0xb3, 0xb4, 0xb5, 0xb6, 0xb7, 0xb8, 0xb9, 0xba,
    0xc2, 0xc3, 0xc4, 0xc5, 0xc6, 0xc7, 0xc8, 0xc9, 0xca, 0xd2, 0xd3, 0xd4, 0xd5, 0xd6, 0xd7, 0xd8, 0xd9, 0xda, 0xe2, 0xe3, 0xe4,
    0xe5, 0xe6, 0xe7, 0xe8, 0xe9, 0xea, 0xf2, 0xf3, 0xf4, 0xf5, 0xf6, 0xf7, 0xf8, 0xf9, 0xfa,
  ],
}

/** Each symbol's code and its length in bits. */
function huffmanCodes({ bits, values }: HuffmanSpec): { code: number; length: number }[] {
  const out: { code: number; length: number }[] = []
  let code = 0
  let k = 0
  for (let length = 1; length <= 16; length++) {
    for (let i = 0; i < bits[length - 1]!; i++) out[values[k++]!] = { code: code++, length }
    code <<= 1
  }
  return out
}

/** A quantisation table at a quality from 1 to 100, in natural order. */
function scaledQuant(base: number[], quality: number): number[] {
  const q = Math.min(100, Math.max(1, quality))
  const scale = q < 50 ? 5000 / q : 200 - 2 * q
  return base.map((v) => Math.min(255, Math.max(1, Math.floor((v * scale + 50) / 100))))
}

/** cos((2x + 1)uπ/16) for each x and u. */
const COS = range(64).map((i) => Math.cos(((2 * (i >> 3) + 1) * (i & 7) * Math.PI) / 16))
const C = (u: number) => (u === 0 ? Math.SQRT1_2 : 1)

/** The 2-D DCT of an 8×8 block (values already centred on 0), separable: rows, then columns. */
function fdct(block: Float64Array): Float64Array {
  const tmp = new Float64Array(64)
  for (let y = 0; y < 8; y++) {
    for (let u = 0; u < 8; u++) {
      let s = 0
      for (let x = 0; x < 8; x++) s += block[y * 8 + x]! * COS[x * 8 + u]!
      tmp[y * 8 + u] = (s * C(u)) / 2
    }
  }
  const out = new Float64Array(64)
  for (let u = 0; u < 8; u++) {
    for (let v = 0; v < 8; v++) {
      let s = 0
      for (let y = 0; y < 8; y++) s += tmp[y * 8 + u]! * COS[y * 8 + v]!
      out[v * 8 + u] = (s * C(v)) / 2
    }
  }
  return out
}

class BitWriter {
  private acc = 0
  private count = 0
  constructor(private readonly bytes: number[]) {}
  write(code: number, length: number) {
    for (let i = length - 1; i >= 0; i--) {
      this.acc = (this.acc << 1) | ((code >> i) & 1)
      if (++this.count === 8) this.flushByte()
    }
  }
  private flushByte() {
    this.bytes.push(this.acc)
    // A 0xff in the data is followed by 0 so it doesn't read as a marker.
    if (this.acc === 0xff) this.bytes.push(0)
    this.acc = 0
    this.count = 0
  }
  /** Pads the last byte with ones. */
  end() {
    if (this.count > 0) this.write((1 << (8 - this.count)) - 1, 8 - this.count)
  }
}

/** The number of bits a coefficient needs, and those bits (a negative one as its ones' complement). */
function magnitude(v: number): { size: number; bits: number } {
  const a = Math.abs(v)
  const size = a === 0 ? 0 : 32 - Math.clz32(a)
  return { size, bits: v >= 0 ? v : v + (1 << size) - 1 }
}

export function encodeJpeg(image: Image, quality = 80): Buffer {
  const { width, height, rgba } = image
  if (!width || !height || width > 65535 || height > 65535) throw new Error(`Bad JPEG size ${width}×${height}`)
  const quant = [scaledQuant(LUMA_QUANT, quality), scaledQuant(CHROMA_QUANT, quality)]
  const dc = [huffmanCodes(DC_LUMA), huffmanCodes(DC_CHROMA)]
  const ac = [huffmanCodes(AC_LUMA), huffmanCodes(AC_CHROMA)]
  const out: number[] = []
  const u16 = (n: number) => out.push(n >> 8, n & 0xff)

  out.push(0xff, 0xd8) // SOI
  out.push(0xff, 0xe0, 0, 16, 0x4a, 0x46, 0x49, 0x46, 0, 1, 1, 0, 0, 1, 0, 1, 0, 0) // APP0: JFIF 1.1, no density
  for (let t = 0; t < 2; t++) {
    out.push(0xff, 0xdb, 0, 67, t)
    for (let i = 0; i < 64; i++) out.push(quant[t]![ZIGZAG[i]!]!)
  }
  out.push(0xff, 0xc0, 0, 17, 8) // SOF0, 8 bits
  u16(height)
  u16(width)
  out.push(3, 1, 0x11, 0, 2, 0x11, 1, 3, 0x11, 1) // Y, Cb, Cr: no subsampling
  const specs: [number, HuffmanSpec][] = [
    [0x00, DC_LUMA],
    [0x10, AC_LUMA],
    [0x01, DC_CHROMA],
    [0x11, AC_CHROMA],
  ]
  for (const [id, spec] of specs) {
    out.push(0xff, 0xc4)
    u16(3 + 16 + spec.values.length)
    out.push(id, ...spec.bits, ...spec.values)
  }
  out.push(0xff, 0xda, 0, 12, 3, 1, 0x00, 2, 0x11, 3, 0x11, 0, 63, 0) // SOS

  const bits = new BitWriter(out)
  const previous = [0, 0, 0]
  const block = [new Float64Array(64), new Float64Array(64), new Float64Array(64)]
  for (let by = 0; by < height; by += 8) {
    for (let bx = 0; bx < width; bx += 8) {
      for (let y = 0; y < 8; y++) {
        for (let x = 0; x < 8; x++) {
          // Edge blocks repeat the last row and column.
          const p = (Math.min(by + y, height - 1) * width + Math.min(bx + x, width - 1)) * 4
          const a = rgba[p + 3]! / 255
          const r = rgba[p]! * a
          const g = rgba[p + 1]! * a
          const b = rgba[p + 2]! * a
          const i = y * 8 + x
          block[0]![i] = 0.299 * r + 0.587 * g + 0.114 * b - 128
          block[1]![i] = -0.168736 * r - 0.331264 * g + 0.5 * b
          block[2]![i] = 0.5 * r - 0.418688 * g - 0.081312 * b
        }
      }
      for (let c = 0; c < 3; c++) {
        const t = c === 0 ? 0 : 1
        const coeffs = fdct(block[c]!)
        const q = quant[t]!
        const zz = ZIGZAG.map((n) => Math.round(coeffs[n]! / q[n]!))
        // DC: the difference from the previous block's.
        const diff = zz[0]! - previous[c]!
        previous[c] = zz[0]!
        const d = magnitude(diff)
        bits.write(dc[t]![d.size]!.code, dc[t]![d.size]!.length)
        if (d.size) bits.write(d.bits, d.size)
        // AC: runs of zeros before each value; 0xf0 for sixteen zeros, 0x00 to end the block.
        let run = 0
        for (let i = 1; i < 64; i++) {
          const v = zz[i]!
          if (v === 0) {
            run++
            continue
          }
          while (run > 15) {
            bits.write(ac[t]![0xf0]!.code, ac[t]![0xf0]!.length)
            run -= 16
          }
          const m = magnitude(v)
          const sym = ac[t]![(run << 4) | m.size]!
          bits.write(sym.code, sym.length)
          bits.write(m.bits, m.size)
          run = 0
        }
        if (run > 0) bits.write(ac[t]![0]!.code, ac[t]![0]!.length)
      }
    }
  }
  bits.end()
  out.push(0xff, 0xd9) // EOI
  return Buffer.from(out)
}
