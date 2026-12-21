import { mkdtempSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import type { ItemDataFile } from '../../src/data/schema.ts'
import type { Image } from './blp.ts'
import { encodeJpeg } from './jpeg.ts'
import {
  backgroundPanel,
  backgroundReport,
  backgroundTargets,
  groupTextures,
  rankTextures,
  shrink,
  stitch,
  texturePathsIn,
  writeTreeBackgrounds,
} from './treeBackgrounds.ts'

const file = {
  characters: {
    classes: [
      {
        id: 1,
        name: 'Barbarian',
        token: 'BARBARIAN',
        specs: [
          { id: 10, name: 'Tactics', token: 'TACTICS' },
          { id: 11, name: 'Protection', token: 'PROTECTION' },
        ],
      },
      { id: 2, name: 'Knight of Xoroth', token: 'FLESHWARDEN', specs: [{ id: 20, name: 'Protection', token: 'PROTECTION' }] },
    ],
  },
} as unknown as Pick<ItemDataFile, 'characters'>

/** An uncompressed BLP2 of one colour. */
function blp(width: number, height: number, bgra: number[]): Uint8Array {
  const header = Buffer.alloc(148 + 1024)
  header.write('BLP2', 0, 'latin1')
  header.writeUInt32LE(1, 4)
  header[8] = 3
  header[9] = 8
  header.writeUInt32LE(width, 12)
  header.writeUInt32LE(height, 16)
  header.writeUInt32LE(header.length, 20)
  header.writeUInt32LE(width * height * 4, 84)
  const data = Buffer.alloc(width * height * 4)
  for (let i = 0; i < width * height; i++) data.set(bgra, i * 4)
  return new Uint8Array(Buffer.concat([header, data]))
}

const solid = (width: number, height: number, rgba: number[]): Image => {
  const out = new Uint8Array(width * height * 4)
  for (let i = 0; i < width * height; i++) out.set(rgba, i * 4)
  return { width, height, rgba: out }
}

describe('finding the trees’ backgrounds', () => {
  const targets = backgroundTargets(file)

  it('has a target per class and per spec', () => {
    expect(targets.map((t) => t.key)).toEqual(['class-1', 'spec-10', 'spec-11', 'class-2', 'spec-20'])
    expect(targets[1]!.specKeys).toEqual(['tactics'])
  })

  it('groups four tiles into one texture', () => {
    const groups = groupTextures([
      'Interface\\TalentFrame\\BarbarianTactics-TopLeft.blp',
      'Interface\\TalentFrame\\BarbarianTactics-TopRight.blp',
      'Interface\\TalentFrame\\BarbarianTactics-BottomLeft.blp',
      'Interface\\TalentFrame\\BarbarianTactics-BottomRight.blp',
      'Interface\\Spec\\Barbarian_Background.blp',
    ])
    expect(groups.map((g) => [g.base, Object.keys(g.files).sort()])).toEqual([
      ['Interface\\TalentFrame\\BarbarianTactics', ['bottomleft', 'bottomright', 'topleft', 'topright']],
      ['Interface\\Spec\\Barbarian_Background', ['whole']],
    ])
  })

  it('matches a spec by its name, a class tree by the class alone, and a shared spec name with its class', () => {
    const groups = groupTextures([
      'Interface\\TalentFrame\\BarbarianTactics-TopLeft.blp',
      'Interface\\TalentFrame\\Barbarian-Background.blp',
      'Interface\\TalentFrame\\BarbarianProtection.blp',
      'Interface\\TalentFrame\\Protection.blp',
      'Interface\\Icons\\Ability_Tactics.blp',
      'Interface\\Glues\\Tactics.blp',
    ])
    const ranked = rankTextures(targets, groups, [])
    const best = (key: string) => ranked.get(key)!.map((c) => c.group.base.split('\\').pop())
    expect(best('spec-10')).toEqual(['BarbarianTactics'])
    expect(best('class-1')).toEqual(['Barbarian-Background'])
    // "Protection" alone could be either class's.
    expect(best('spec-11')).toEqual(['BarbarianProtection'])
    expect(best('spec-20')).toEqual([])
  })

  it('favours textures the talent addon names', () => {
    const groups = groupTextures(['Interface\\TalentFrame\\Tactics.blp', 'Interface\\Advancement\\Bg\\Tactics.blp'])
    const paths = texturePathsIn('frame:SetTexture("Interface\\\\Advancement\\\\Bg\\\\" .. spec)').map((p) => p.toLowerCase().replace(/[^a-z0-9]/g, ''))
    expect(paths).toEqual(['interfaceadvancementbg'])
    expect(rankTextures(targets, groups, paths).get('spec-10')!.map((c) => c.group.base)[0]).toBe('Interface\\Advancement\\Bg\\Tactics')
  })
})

describe('putting a background together', () => {
  it('stitches the tiles, the top ones above the bottom ones', () => {
    const img = stitch({
      topleft: solid(2, 2, [255, 0, 0, 255]),
      topright: solid(1, 2, [0, 255, 0, 255]),
      bottomleft: solid(2, 1, [0, 0, 255, 255]),
    })
    expect([img.width, img.height]).toEqual([3, 3])
    const px = (x: number, y: number) => [...img.rgba.subarray((y * 3 + x) * 4, (y * 3 + x) * 4 + 4)]
    expect([px(0, 0), px(2, 0), px(1, 2), px(2, 2)]).toEqual([
      [255, 0, 0, 255],
      [0, 255, 0, 255],
      [0, 0, 255, 255],
      [0, 0, 0, 0],
    ])
  })

  it('shrinks by averaging', () => {
    const img = solid(4, 2, [0, 0, 0, 255])
    img.rgba.set([200, 100, 0, 255], 0)
    const small = shrink(img, 2)
    expect([small.width, small.height]).toEqual([2, 1])
    expect([...small.rgba.subarray(0, 4)]).toEqual([50, 25, 0, 255])
    expect(shrink(img, 8)).toBe(img)
  })

  it('writes a baseline JPEG', () => {
    const jpg = encodeJpeg(solid(20, 10, [10, 200, 30, 255]))
    expect([...jpg.subarray(0, 2)]).toEqual([0xff, 0xd8])
    expect([...jpg.subarray(-2)]).toEqual([0xff, 0xd9])
    const sof = jpg.indexOf(Buffer.from([0xff, 0xc0]))
    expect([jpg.readUInt16BE(sof + 5), jpg.readUInt16BE(sof + 7)]).toEqual([10, 20])
  })
})

describe('a background texture’s art', () => {
  it('keeps the first of an atlas’s two scenes and leaves out the black around them', () => {
    // A 10×10 black square, the scene (6×2, its bright copy over its dim one) in the top left.
    const img = solid(10, 10, [0, 0, 0, 255])
    for (let y = 0; y < 4; y++) for (let x = 0; x < 6; x++) img.rgba.set(y < 2 ? [200, 100, 50, 255] : [190, 95, 45, 255], (y * 10 + x) * 4)
    const art = backgroundPanel(img)
    expect([art.width, art.height]).toEqual([6, 2])
    expect([...art.rgba.subarray(0, 4)]).toEqual([200, 100, 50, 255])
  })

  it('keeps a texture that is one scene whole', () => {
    const img = solid(8, 8, [0, 0, 0, 255])
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) img.rgba.set(y < 4 ? [200, 200, 200, 255] : [20, 40, 160, 255], (y * 8 + x) * 4)
    expect(backgroundPanel(img)).toMatchObject({ width: 8, height: 8 })
  })
})

describe('writeTreeBackgrounds', () => {
  it('writes the trees it finds, an index and a report, and removes stale ones', () => {
    const out = mkdtempSync(join(tmpdir(), 'trees-'))
    writeFileSync(join(out, 'spec-99.jpg'), 'old')
    const files: Record<string, Uint8Array> = {
      'Interface\\TalentFrame\\Backgrounds\\BarbarianTalentBackground1.blp': blp(256, 256, [0, 0, 200, 255]),
      // A spec's texture is used only when config names it.
      'Interface\\TalentFrame\\BarbarianTactics-TopLeft.blp': blp(256, 256, [0, 0, 200, 255]),
      'Interface\\TalentFrame\\BarbarianTactics-TopRight.blp': blp(64, 256, [0, 0, 200, 255]),
      'Interface\\TalentFrame\\BarbarianTactics-BottomLeft.blp': blp(256, 64, [200, 0, 0, 255]),
      // Too small to be a tree's background.
      'Interface\\TalentFrame\\Barbarian-Background.blp': blp(32, 32, [0, 0, 200, 255]),
    }
    const client = {
      search: (mask: string) => (mask.endsWith('.blp') ? Object.keys(files) : []),
      read: (inner: string) => files[inner],
    }
    const result = writeTreeBackgrounds(file, client, out)
    expect(readdirSync(out).sort()).toEqual(['class-1.jpg', 'index.json'])
    expect(JSON.parse(readFileSync(join(out, 'index.json'), 'utf8'))).toEqual({ 'class-1': 'class-1.jpg' })
    expect(result).toMatchObject({ written: 1, removed: 1 })
    // The texture's top half: its two halves are the same.
    expect(backgroundReport(result)).toContain(
      '| Barbarian | class-1 | `Interface\\TalentFrame\\Backgrounds\\BarbarianTalentBackground1` | 256×128 |',
    )
    expect(result.picked.find((p) => p.target.key === 'spec-10')?.source).toBeUndefined()
    expect(writeTreeBackgrounds(file, client, out)).toMatchObject({ written: 0, unchanged: 1 })
    const named = writeTreeBackgrounds(file, client, out, { 'spec-10': 'Interface\\TalentFrame\\BarbarianTactics' })
    expect(named.picked.find((p) => p.target.key === 'spec-10')).toMatchObject({
      source: 'Interface\\TalentFrame\\BarbarianTactics',
      size: '320×320',
    })
  })
})
