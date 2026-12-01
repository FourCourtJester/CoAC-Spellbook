/**
 * Decodes the largest image of a BLP2 texture (the format of the client's icons) to RGBA.
 *
 * BLP2 header (148 bytes, then a 256-colour BGRA palette):
 *   0  "BLP2"           4  type (1)
 *   8  compression: 1 palettised, 2 DXT, 3 uncompressed BGRA
 *   9  alpha depth: 0, 1, 4 or 8 bits
 *   10 alpha type: for DXT, 7 means DXT5 (otherwise DXT3 when alpha depth > 1)
 *   11 has mipmaps      12 width      16 height
 *   20 mipmap offsets (16)            84 mipmap sizes (16)
 *   148 palette (256 × 4 bytes)
 */
export interface Image {
  width: number
  height: number
  /** RGBA, 4 bytes per pixel, rows top to bottom. */
  rgba: Uint8Array
}

const HEADER = 148

export function decodeBlp(buf: Uint8Array): Image {
  const view = new DataView(buf.buffer, buf.byteOffset, buf.byteLength)
  const magic = String.fromCharCode(buf[0]!, buf[1]!, buf[2]!, buf[3]!)
  if (magic !== 'BLP2') throw new Error(`Not a BLP2 file (starts with "${magic}")`)
  const compression = buf[8]!
  const alphaDepth = buf[9]!
  const alphaType = buf[10]!
  const width = view.getUint32(12, true)
  const height = view.getUint32(16, true)
  const offset = view.getUint32(20, true)
  const size = view.getUint32(84, true)
  if (!width || !height || width > 4096 || height > 4096) throw new Error(`Bad BLP size ${width}×${height}`)
  if (offset + size > buf.length) throw new Error('BLP image data runs past the end of the file')
  const data = buf.subarray(offset, offset + size)

  switch (compression) {
    case 1:
      return { width, height, rgba: decodePalettised(buf.subarray(HEADER, HEADER + 1024), data, width, height, alphaDepth) }
    case 2: {
      const format = alphaDepth <= 1 ? 'dxt1' : alphaType === 7 ? 'dxt5' : 'dxt3'
      return { width, height, rgba: decodeDxt(data, width, height, format) }
    }
    case 3: {
      const rgba = new Uint8Array(width * height * 4)
      for (let i = 0; i < width * height; i++) {
        rgba[i * 4] = data[i * 4 + 2]!
        rgba[i * 4 + 1] = data[i * 4 + 1]!
        rgba[i * 4 + 2] = data[i * 4]!
        rgba[i * 4 + 3] = data[i * 4 + 3]!
      }
      return { width, height, rgba }
    }
    default:
      throw new Error(`Unknown BLP compression ${compression}`)
  }
}

function decodePalettised(palette: Uint8Array, data: Uint8Array, width: number, height: number, alphaDepth: number): Uint8Array {
  const count = width * height
  const rgba = new Uint8Array(count * 4)
  const alpha = data.subarray(count)
  for (let i = 0; i < count; i++) {
    const p = data[i]! * 4
    rgba[i * 4] = palette[p + 2]!
    rgba[i * 4 + 1] = palette[p + 1]!
    rgba[i * 4 + 2] = palette[p]!
    let a = 255
    if (alphaDepth === 1) a = (alpha[i >> 3]! >> (i & 7)) & 1 ? 255 : 0
    else if (alphaDepth === 4) a = ((alpha[i >> 1]! >> ((i & 1) * 4)) & 0xf) * 17
    else if (alphaDepth === 8) a = alpha[i]!
    rgba[i * 4 + 3] = a
  }
  return rgba
}

function rgb565(c: number): [number, number, number] {
  const r = (c >> 11) & 0x1f
  const g = (c >> 5) & 0x3f
  const b = c & 0x1f
  return [(r << 3) | (r >> 2), (g << 2) | (g >> 4), (b << 3) | (b >> 2)]
}

function decodeDxt(data: Uint8Array, width: number, height: number, format: 'dxt1' | 'dxt3' | 'dxt5'): Uint8Array {
  const rgba = new Uint8Array(width * height * 4)
  const blockBytes = format === 'dxt1' ? 8 : 16
  const blocksX = Math.max(1, Math.ceil(width / 4))
  const blocksY = Math.max(1, Math.ceil(height / 4))
  const colours = new Uint8Array(16)
  const alphas = new Uint8Array(16).fill(255)
  for (let by = 0; by < blocksY; by++) {
    for (let bx = 0; bx < blocksX; bx++) {
      let pos = (by * blocksX + bx) * blockBytes
      if (pos + blockBytes > data.length) continue
      if (format === 'dxt3') {
        for (let i = 0; i < 16; i++) alphas[i] = ((data[pos + (i >> 1)]! >> ((i & 1) * 4)) & 0xf) * 17
        pos += 8
      } else if (format === 'dxt5') {
        const a0 = data[pos]!
        const a1 = data[pos + 1]!
        const table = [a0, a1]
        if (a0 > a1) for (let i = 1; i < 7; i++) table.push(Math.round(((7 - i) * a0 + i * a1) / 7))
        else {
          for (let i = 1; i < 5; i++) table.push(Math.round(((5 - i) * a0 + i * a1) / 5))
          table.push(0, 255)
        }
        // 48 bits of 3-bit indices, little-endian.
        let bits = 0
        for (let i = 5; i >= 0; i--) bits = bits * 256 + data[pos + 2 + i]!
        for (let i = 0; i < 16; i++) {
          alphas[i] = table[Math.floor(bits / 2 ** (3 * i)) % 8]!
        }
        pos += 8
      }
      const c0 = data[pos]! | (data[pos + 1]! << 8)
      const c1 = data[pos + 2]! | (data[pos + 3]! << 8)
      const p0 = rgb565(c0)
      const p1 = rgb565(c1)
      const mix = (w0: number, w1: number): number[] => [0, 1, 2].map((k) => Math.round((w0 * p0[k]! + w1 * p1[k]!) / (w0 + w1)))
      const palette: number[][] = [
        [...p0, 255],
        [...p1, 255],
      ]
      // DXT1 with c0 <= c1 has a midpoint and a transparent colour; otherwise two thirds.
      if (format !== 'dxt1' || c0 > c1) palette.push([...mix(2, 1), 255], [...mix(1, 2), 255])
      else palette.push([...mix(1, 1), 255], [0, 0, 0, 0])
      const indices = (data[pos + 4]! | (data[pos + 5]! << 8) | (data[pos + 6]! << 16) | (data[pos + 7]! << 24)) >>> 0
      for (let i = 0; i < 16; i++) colours[i] = (indices >>> (2 * i)) & 3
      for (let i = 0; i < 16; i++) {
        const x = bx * 4 + (i & 3)
        const y = by * 4 + (i >> 2)
        if (x >= width || y >= height) continue
        const c = palette[colours[i]!]!
        const o = (y * width + x) * 4
        rgba[o] = c[0]!
        rgba[o + 1] = c[1]!
        rgba[o + 2] = c[2]!
        rgba[o + 3] = format === 'dxt1' ? c[3]! : alphas[i]!
      }
    }
  }
  return rgba
}
