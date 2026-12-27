import { existsSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { inflateSync } from 'node:zlib'
import { describe, expect, it } from 'vitest'
import { decodeBlp, type Image } from './blp.ts'
import { CONSUMABLE_SLOT_ICONS } from '../../schema/consumableIcons.ts'
import { FALLBACK_ICON, iconNames, iconPath, PAPERDOLL_ICONS, writeIcons } from './extractIcons.ts'
import { encodePng } from './png.ts'

/** A BLP2 file with one image. `palette` is BGRA, as stored. */
function blp(opts: {
  compression: number
  alphaDepth: number
  alphaType?: number
  width: number
  height: number
  data: number[]
  palette?: number[][]
}): Uint8Array {
  const header = Buffer.alloc(148 + 1024)
  header.write('BLP2', 0, 'latin1')
  header.writeUInt32LE(1, 4)
  header[8] = opts.compression
  header[9] = opts.alphaDepth
  header[10] = opts.alphaType ?? 0
  header.writeUInt32LE(opts.width, 12)
  header.writeUInt32LE(opts.height, 16)
  header.writeUInt32LE(header.length, 20)
  header.writeUInt32LE(opts.data.length, 84)
  opts.palette?.forEach((c, i) => header.set(c, 148 + i * 4))
  return new Uint8Array(Buffer.concat([header, Buffer.from(opts.data)]))
}

const pixel = (img: Image, x: number, y: number) => [...img.rgba.subarray((y * img.width + x) * 4, (y * img.width + x) * 4 + 4)]

/** One DXT colour block: red and blue end points, pixels 0-3 use indices 0, 1, 2, 3. */
const RED = [0x00, 0xf8]
const BLUE = [0x1f, 0x00]
const INDICES = [0xe4, 0, 0, 0]

describe('decodeBlp', () => {
  it('decodes palettised images with 8-bit and 1-bit alpha', () => {
    const palette = [
      [0x10, 0x20, 0x30, 0],
      [0x40, 0x50, 0x60, 0],
    ]
    const eight = decodeBlp(blp({ compression: 1, alphaDepth: 8, width: 2, height: 1, palette, data: [0, 1, 128, 255] }))
    expect(pixel(eight, 0, 0)).toEqual([0x30, 0x20, 0x10, 128])
    expect(pixel(eight, 1, 0)).toEqual([0x60, 0x50, 0x40, 255])
    const one = decodeBlp(blp({ compression: 1, alphaDepth: 1, width: 2, height: 1, palette, data: [1, 0, 0b10] }))
    expect(pixel(one, 0, 0)).toEqual([0x60, 0x50, 0x40, 0])
    expect(pixel(one, 1, 0)).toEqual([0x30, 0x20, 0x10, 255])
  })

  it('decodes DXT1 with four colours, and with a transparent colour', () => {
    const img = decodeBlp(blp({ compression: 2, alphaDepth: 0, width: 4, height: 4, data: [...RED, ...BLUE, ...INDICES] }))
    expect([0, 1, 2, 3].map((x) => pixel(img, x, 0))).toEqual([
      [255, 0, 0, 255],
      [0, 0, 255, 255],
      [170, 0, 85, 255],
      [85, 0, 170, 255],
    ])
    expect(pixel(img, 0, 3)).toEqual([255, 0, 0, 255])
    // End points in the other order: index 2 is the midpoint, index 3 transparent.
    const alpha = decodeBlp(blp({ compression: 2, alphaDepth: 1, width: 4, height: 4, data: [...BLUE, ...RED, ...INDICES] }))
    expect(pixel(alpha, 2, 0)).toEqual([128, 0, 128, 255])
    expect(pixel(alpha, 3, 0)).toEqual([0, 0, 0, 0])
  })

  it('decodes DXT3 and DXT5 alpha', () => {
    const dxt3 = decodeBlp(
      blp({ compression: 2, alphaDepth: 8, alphaType: 1, width: 4, height: 4, data: [0xf0, 0x5a, 0, 0, 0, 0, 0, 0, ...RED, ...BLUE, ...INDICES] }),
    )
    expect([0, 1, 2, 3].map((x) => pixel(dxt3, x, 0)[3])).toEqual([0, 255, 170, 85])
    // Alpha end points 255 and 0 with interpolated steps; pixels 0-2 use alpha indices 0, 1, 2.
    const dxt5 = decodeBlp(
      blp({ compression: 2, alphaDepth: 8, alphaType: 7, width: 4, height: 4, data: [255, 0, 0x88, 0, 0, 0, 0, 0, ...RED, ...BLUE, ...INDICES] }),
    )
    expect([0, 1, 2].map((x) => pixel(dxt5, x, 0)[3])).toEqual([255, 0, 219])
    expect(pixel(dxt5, 1, 0).slice(0, 3)).toEqual([0, 0, 255])
  })

  it('decodes uncompressed BGRA', () => {
    const img = decodeBlp(blp({ compression: 3, alphaDepth: 8, width: 1, height: 1, data: [1, 2, 3, 4] }))
    expect(pixel(img, 0, 0)).toEqual([3, 2, 1, 4])
  })

  it('rejects other files', () => {
    expect(() => decodeBlp(new Uint8Array(Buffer.from('BLP1....')))).toThrow(/Not a BLP2/)
  })
})

/** Reads back an RGBA PNG written by encodePng. */
function readPng(png: Buffer): Image {
  expect([...png.subarray(0, 8)]).toEqual([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
  const width = png.readUInt32BE(16)
  const height = png.readUInt32BE(20)
  let pos = 8
  const idat: Buffer[] = []
  while (pos < png.length) {
    const length = png.readUInt32BE(pos)
    if (png.toString('latin1', pos + 4, pos + 8) === 'IDAT') idat.push(png.subarray(pos + 8, pos + 8 + length))
    pos += 12 + length
  }
  const raw = inflateSync(Buffer.concat(idat))
  const stride = width * 4
  const rgba = new Uint8Array(stride * height)
  for (let y = 0; y < height; y++) {
    expect(raw[y * (stride + 1)]).toBe(1)
    for (let x = 0; x < stride; x++) {
      const left = x >= 4 ? rgba[y * stride + x - 4]! : 0
      rgba[y * stride + x] = (raw[y * (stride + 1) + 1 + x]! + left) & 0xff
    }
  }
  return { width, height, rgba }
}

describe('encodePng', () => {
  it('round-trips the pixels', () => {
    const rgba = new Uint8Array(3 * 2 * 4).map((_, i) => (i * 37) & 0xff)
    const back = readPng(encodePng({ width: 3, height: 2, rgba }))
    expect(back.width).toBe(3)
    expect(back.height).toBe(2)
    expect([...back.rgba]).toEqual([...rgba])
  })
})

describe('icons', () => {
  const SLOT_ICONS = [...new Set(Object.values(CONSUMABLE_SLOT_ICONS))]
  const notUi = (n: string) => !PAPERDOLL_ICONS.includes(n) && !SLOT_ICONS.includes(n as never)

  it('lists each icon the data uses once, with the fallback', () => {
    const names = iconNames({
      items: [{ icon: 'INV_Sword_04' }, { icon: 'inv_sword_04' }, {}] as never,
      itemRefs: { 1: { name: 'Bar', quality: 1, icon: 'INV_Ingot_03' } },
      enchants: [{ icon: 'Spell_Holy_GreaterHeal' }] as never,
      consumables: [{ icon: 'INV_Misc_Food_10' }] as never,
    })
    expect(names.filter(notUi)).toEqual(['INV_Ingot_03', 'INV_Misc_Food_10', FALLBACK_ICON, 'INV_Sword_04', 'Spell_Holy_GreaterHeal', 'Trade_Engraving'])
    expect(names).toEqual(expect.arrayContaining([...PAPERDOLL_ICONS, ...SLOT_ICONS]))
  })

  it('adds the spell export\'s icons', () => {
    const names = iconNames({ items: [{ icon: 'Spell_Nature_Earthquake' }] as never, itemRefs: {} }, {
      spells: { 1: { id: 1, icon: 'spell_nature_earthquake' }, 2: { id: 2, icon: 'Ability_Druid_Mangle' }, 3: { id: 3 } } as never,
    })
    expect(names.filter(notUi)).toEqual(['Ability_Druid_Mangle', FALLBACK_ICON, 'Spell_Nature_Earthquake', 'Trade_Engraving'])
  })

  it('finds empty-slot pictures in the character sheet folder', () => {
    expect(iconPath('UI-PaperDoll-Slot-Head')).toBe('Interface\\PaperDoll\\UI-PaperDoll-Slot-Head.blp')
    expect(iconPath('INV_Sword_04')).toBe('Interface\\Icons\\INV_Sword_04.blp')
  })

  it('writes PNGs, keeps unchanged files and ones no longer used', () => {
    const out = mkdtempSync(join(tmpdir(), 'coa-icons-'))
    writeFileSync(join(out, 'old_icon.png'), 'x')
    const file = blp({ compression: 3, alphaDepth: 8, width: 1, height: 1, data: [1, 2, 3, 4] })
    const read = (inner: string) => (inner === 'Interface\\Icons\\INV_Sword_04.blp' ? file : undefined)
    const first = writeIcons(['INV_Sword_04', 'INV_Missing'], read, out)
    expect(first).toMatchObject({ written: 1, unchanged: 0, unused: 1, missing: ['INV_Missing'] })
    expect(readdirSync(out)).toEqual(['inv_sword_04.png', 'old_icon.png'])
    expect(readPng(readFileSync(join(out, 'inv_sword_04.png'))).rgba).toEqual(new Uint8Array([3, 2, 1, 4]))
    const second = writeIcons(['INV_Sword_04'], read, out)
    expect(second).toMatchObject({ written: 0, unchanged: 1, unused: 1 })
    expect(existsSync(join(out, 'inv_sword_04.png'))).toBe(true)
  })
})
