/**
 * Finds the talent trees' backgrounds in the client and writes them into public/talent-backgrounds
 * as JPEGs, with an index the planner reads: `class-<id>` for a class tree, `spec-<id>` for a spec's.
 *
 * Nothing in the data names the textures, so they are found by name: textures whose file name holds
 * the spec's token or name (the class's, for its class tree), in a folder or file that looks like a
 * talent or background texture. A tree drawn in four tiles (-TopLeft, -TopRight, -BottomLeft,
 * -BottomRight, as the game's own talent frame does) is put back together. Texture paths the
 * talent addon's code names count in a texture's favour. reports/talent-backgrounds.md says what was
 * picked and what else was found, and config/talent-backgrounds.json can name the right texture for
 * a tree when the guess is wrong.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import type { ItemDataFile } from '../../src/data/schema.ts'
import { decodeBlp, type Image } from './blp.ts'
import { encodeJpeg } from './jpeg.ts'

export interface BackgroundTarget {
  /** `class-<id>` or `spec-<id>`. */
  key: string
  label: string
  classKeys: string[]
  /** The spec's token and name, normalised; none for a class tree. */
  specKeys?: string[]
  /** The class's other specs' keys: a texture naming one of them isn't this tree's. */
  otherSpecKeys: string[]
}

const TILES = ['topleft', 'topright', 'bottomleft', 'bottomright'] as const
type Tile = (typeof TILES)[number]

/** One texture, or the four tiles of one: `base` is the path without the tile suffix and extension. */
export interface TextureGroup {
  base: string
  files: Partial<Record<Tile | 'whole', string>>
}

export interface Candidate {
  group: TextureGroup
  score: number
}

/** Lower case letters and digits only: "Beast Mastery" and "BEASTMASTERY" both read "beastmastery". */
export const normalise = (s: string): string => s.toLowerCase().replace(/[^a-z0-9]/g, '')

/** The keys a name is found by: its normalised forms, too short ones left out (they'd match anything). */
const keys = (...names: (string | undefined)[]) => [...new Set(names.filter(Boolean).map((n) => normalise(n!)))].filter((k) => k.length >= 4)

/** One target per class and per spec. */
export function backgroundTargets(file: Pick<ItemDataFile, 'characters'>): BackgroundTarget[] {
  const out: BackgroundTarget[] = []
  for (const cls of file.characters?.classes ?? []) {
    const classKeys = keys(cls.token, cls.name)
    const specs = (cls.specs ?? []).map((s) => ({ spec: s, keys: keys(s.token, s.name) }))
    out.push({ key: `class-${cls.id}`, label: cls.name, classKeys, otherSpecKeys: specs.flatMap((s) => s.keys) })
    for (const { spec, keys: specKeys } of specs) {
      out.push({
        key: `spec-${spec.id}`,
        label: `${cls.name}: ${spec.name}`,
        classKeys,
        specKeys,
        otherSpecKeys: specs.filter((s) => s.spec !== spec).flatMap((s) => s.keys.filter((k) => !specKeys.includes(k))),
      })
    }
  }
  return out
}

/** Groups texture paths into whole textures and four-tile ones. */
export function groupTextures(paths: string[]): TextureGroup[] {
  const groups = new Map<string, TextureGroup>()
  for (const path of paths) {
    const stem = path.replace(/\.blp$/i, '')
    const tile = /^(.*?)[-_ ]?(top[-_ ]?left|top[-_ ]?right|bottom[-_ ]?left|bottom[-_ ]?right)$/i.exec(stem)
    const base = tile ? tile[1]! : stem
    const part: Tile | 'whole' = tile ? (normalise(tile[2]!) as Tile) : 'whole'
    let group = groups.get(base.toLowerCase())
    if (!group) groups.set(base.toLowerCase(), (group = { base, files: {} }))
    group.files[part] = path
  }
  return [...groups.values()]
}

const isTiled = (g: TextureGroup) => TILES.some((t) => g.files[t])

/** Folders and names a tree background lives under. */
const LOOKS_LIKE_BACKGROUND = /talent|advancement|spec|background|backdrop|bg|tree/i
/** Names of things that aren't backgrounds. */
const NOT_A_BACKGROUND = /icon|button|border|highlight|glow|arrow|cursor|minimap|portrait|ring$|tab$/i

/** The file name of a texture's base, normalised. */
const fileName = (g: TextureGroup) => normalise(g.base.split('\\').pop() ?? g.base)

/**
 * How well a texture fits a tree, or undefined when it doesn't: its file name must name the spec
 * (a spec tree) or the class and no spec of it (the class tree). A spec key shared with another
 * class's spec needs the class named in the path too. `addonPaths` are texture paths (or the start
 * of them) the talent addon names, normalised.
 */
export function scoreTexture(target: BackgroundTarget, g: TextureGroup, ambiguous: Set<string>, addonPaths: string[]): number | undefined {
  const name = fileName(g)
  const path = normalise(g.base)
  if (!LOOKS_LIKE_BACKGROUND.test(g.base) || NOT_A_BACKGROUND.test(g.base.split('\\').pop() ?? '')) return undefined
  const classInPath = target.classKeys.some((k) => path.includes(k))
  let score = 10
  if (target.specKeys) {
    const matched = target.specKeys.filter((k) => name.includes(k))
    if (!matched.length) return undefined
    if (matched.every((k) => ambiguous.has(k)) && !classInPath) return undefined
    if (target.otherSpecKeys.some((k) => name.includes(k) && !matched.some((m) => m.includes(k)))) return undefined
    if (classInPath) score += 5
  } else {
    if (!target.classKeys.some((k) => name.includes(k))) return undefined
    if (target.otherSpecKeys.some((k) => name.includes(k))) return undefined
  }
  if (isTiled(g)) score += 2
  if (/background|backdrop|bg$/i.test(g.base.split('\\').pop() ?? '')) score += 1
  if (addonPaths.some((p) => path.startsWith(p) || p.startsWith(path))) score += 3
  return score
}

/** Every target's fitting textures, best first. */
export function rankTextures(targets: BackgroundTarget[], groups: TextureGroup[], addonPaths: string[]): Map<string, Candidate[]> {
  // A spec key more than one class has ("Protection", "Restoration") says nothing about the class.
  const classesBySpecKey = new Map<string, Set<string>>()
  for (const t of targets) {
    for (const k of t.specKeys ?? []) {
      const set = classesBySpecKey.get(k) ?? new Set<string>()
      set.add(t.classKeys.join())
      classesBySpecKey.set(k, set)
    }
  }
  const ambiguous = new Set([...classesBySpecKey].filter(([, set]) => set.size > 1).map(([k]) => k))
  const out = new Map<string, Candidate[]>()
  for (const target of targets) {
    const found: Candidate[] = []
    for (const group of groups) {
      const score = scoreTexture(target, group, ambiguous, addonPaths)
      if (score !== undefined) found.push({ group, score })
    }
    found.sort((a, b) => b.score - a.score || a.group.base.length - b.group.base.length || a.group.base.localeCompare(b.group.base))
    out.set(target.key, found)
  }
  return out
}

/** Texture paths named in addon code: string literals starting with "Interface\", normalised. */
export function texturePathsIn(code: string): string[] {
  const out = new Set<string>()
  for (const m of code.matchAll(/["'](Interface[\\/][^"'\n]+)["']/gi)) {
    const path = m[1]!.replace(/\//g, '\\').replace(/\\\\/g, '\\').replace(/\.(blp|tga)$/i, '')
    if (normalise(path).length > 'interface'.length) out.add(path)
  }
  return [...out]
}

/** Puts four tiles back together: the top two side by side, the bottom two under them. */
export function stitch(tiles: Partial<Record<Tile, Image>>): Image {
  const tl = tiles.topleft
  const tr = tiles.topright
  const bl = tiles.bottomleft
  const br = tiles.bottomright
  const leftW = Math.max(tl?.width ?? 0, bl?.width ?? 0)
  const rightW = Math.max(tr?.width ?? 0, br?.width ?? 0)
  const topH = Math.max(tl?.height ?? 0, tr?.height ?? 0)
  const bottomH = Math.max(bl?.height ?? 0, br?.height ?? 0)
  const width = leftW + rightW
  const height = topH + bottomH
  const rgba = new Uint8Array(width * height * 4)
  const place = (img: Image | undefined, x0: number, y0: number) => {
    if (!img) return
    for (let y = 0; y < img.height; y++) rgba.set(img.rgba.subarray(y * img.width * 4, (y + 1) * img.width * 4), ((y0 + y) * width + x0) * 4)
  }
  place(tl, 0, 0)
  place(tr, leftW, 0)
  place(bl, 0, topH)
  place(br, leftW, topH)
  return { width, height, rgba }
}

/** Shrinks an image to at most `maxWidth` wide, averaging the pixels each new one covers. */
export function shrink(img: Image, maxWidth: number): Image {
  if (img.width <= maxWidth) return img
  const width = maxWidth
  const height = Math.max(1, Math.round((img.height * maxWidth) / img.width))
  const rgba = new Uint8Array(width * height * 4)
  const sx = img.width / width
  const sy = img.height / height
  for (let y = 0; y < height; y++) {
    const y0 = Math.floor(y * sy)
    const y1 = Math.max(y0 + 1, Math.floor((y + 1) * sy))
    for (let x = 0; x < width; x++) {
      const x0 = Math.floor(x * sx)
      const x1 = Math.max(x0 + 1, Math.floor((x + 1) * sx))
      const sum = [0, 0, 0, 0]
      for (let yy = y0; yy < y1; yy++) {
        for (let xx = x0; xx < x1; xx++) {
          const p = (yy * img.width + xx) * 4
          for (let c = 0; c < 4; c++) sum[c]! += img.rgba[p + c]!
        }
      }
      const n = (y1 - y0) * (x1 - x0)
      const q = (y * width + x) * 4
      for (let c = 0; c < 4; c++) rgba[q + c] = Math.round(sum[c]! / n)
    }
  }
  return { width, height, rgba }
}

/** A pixel this dark (each of red, green, blue) counts as the black around a texture's art. */
const BLACK = 12

/** The part of an image inside its black border, or the image when it has no art at all. */
export function trimBlack(img: Image): Image {
  const lit = (x: number, y: number) => {
    const p = (y * img.width + x) * 4
    return img.rgba[p]! > BLACK || img.rgba[p + 1]! > BLACK || img.rgba[p + 2]! > BLACK
  }
  let top = img.height
  let bottom = -1
  let left = img.width
  let right = -1
  for (let y = 0; y < img.height; y++) {
    for (let x = 0; x < img.width; x++) {
      if (!lit(x, y)) continue
      if (y < top) top = y
      if (y > bottom) bottom = y
      if (x < left) left = x
      if (x > right) right = x
    }
  }
  if (bottom < 0) return img
  return crop(img, left, top, right - left + 1, bottom - top + 1)
}

/** A rectangle of an image. */
export function crop(img: Image, x0: number, y0: number, width: number, height: number): Image {
  const rgba = new Uint8Array(width * height * 4)
  for (let y = 0; y < height; y++) rgba.set(img.rgba.subarray(((y0 + y) * img.width + x0) * 4, ((y0 + y) * img.width + x0 + width) * 4), y * width * 4)
  return { width, height, rgba }
}

/** How much the top and bottom halves of an image differ: the mean difference of a colour, 0–255. */
function halvesDiffer(img: Image): number {
  const half = Math.floor(img.height / 2)
  const offset = (img.height - half) * img.width * 4
  let sum = 0
  for (let i = 0; i < half * img.width * 4; i++) if (i % 4 !== 3) sum += Math.abs(img.rgba[i]! - img.rgba[offset + i]!)
  return sum / (half * img.width * 3)
}

/**
 * The art of a background texture. The class textures (<Class>TalentBackground1) are atlases: the
 * scene drawn twice, bright over dim, in the top left of a black square. This keeps the first.
 */
export function backgroundPanel(img: Image): Image {
  const art = trimBlack(img)
  if (art.height >= 4 && halvesDiffer(art) < 16) return crop(art, 0, 0, art.width, Math.floor(art.height / 2))
  return art
}

/** The widest a background is kept: a scene is shown about 1,100 pixels wide, half of it behind each tree. */
export const MAX_WIDTH = 1024
/** Smaller than this, a texture is a decoration, not a tree's background. */
const MIN_WIDTH = 192

/** Reads a texture, its tiles put together. Undefined if it can't be read or is too small. */
function readTexture(group: TextureGroup, read: (inner: string) => Uint8Array | undefined): Image | undefined {
  try {
    if (group.files.whole && !isTiled(group)) {
      const data = read(group.files.whole)
      return data ? decodeBlp(data) : undefined
    }
    const tiles: Partial<Record<Tile, Image>> = {}
    for (const t of TILES) {
      const path = group.files[t]
      const data = path ? read(path) : undefined
      if (data) tiles[t] = decodeBlp(data)
    }
    return Object.keys(tiles).length ? stitch(tiles) : undefined
  } catch {
    return undefined
  }
}

export interface BackgroundResult {
  picked: { target: BackgroundTarget; source?: string; size?: string; candidates: Candidate[] }[]
  written: number
  unchanged: number
  removed: number
  textures: number
  addonPaths: string[]
}

export interface BackgroundSource {
  search(mask: string): string[]
  read(inner: string): Uint8Array | undefined
}

/**
 * Writes `<outDir>/<key>.jpg` for each tree a background is found for, and `<outDir>/index.json`
 * (key → file name). `overrides` names a tree's texture (a path without extension, tiles' without
 * their suffix) when the guess is wrong. Unchanged files are left alone; stale ones are removed.
 */
export function writeTreeBackgrounds(
  file: Pick<ItemDataFile, 'characters'>,
  client: BackgroundSource,
  outDir: string,
  overrides: Record<string, string> = {},
): BackgroundResult {
  const targets = backgroundTargets(file)
  const textures = client.search('Interface\\*.blp')
  const groups = groupTextures(textures)
  const addonPaths = new Set<string>()
  for (const mask of ['Interface\\*.lua', 'Interface\\*.xml']) {
    for (const path of client.search(mask)) {
      if (!/advancement|talent/i.test(path)) continue
      const data = client.read(path)
      if (data) for (const p of texturePathsIn(Buffer.from(data).toString('latin1'))) addonPaths.add(p)
    }
  }
  const ranked = rankTextures(targets, groups, [...addonPaths].map(normalise))
  const byBase = new Map(groups.map((g) => [g.base.toLowerCase(), g]))

  mkdirSync(outDir, { recursive: true })
  const result: BackgroundResult = { picked: [], written: 0, unchanged: 0, removed: 0, textures: textures.length, addonPaths: [...addonPaths].sort() }
  const index: Record<string, string> = {}
  for (const target of targets) {
    const candidates = ranked.get(target.key) ?? []
    const override = overrides[target.key]?.replace(/\.blp$/i, '')
    // A spec tree's background is named in config only: the spec textures found by name were other
    // games' art (dungeon finder pictures, old talent frames), and the planner shows the class's
    // scene behind both trees when a spec has none.
    const guesses = target.specKeys ? [] : candidates.map((c) => c.group)
    const tryOrder = override ? [byBase.get(override.toLowerCase()) ?? { base: override, files: { whole: `${override}.blp` } }] : guesses
    let image: Image | undefined
    let source: TextureGroup | undefined
    for (const group of tryOrder) {
      const img = readTexture(group, client.read)
      if (img && img.width >= MIN_WIDTH) {
        image = img
        source = group
        break
      }
    }
    if (!image || !source) {
      result.picked.push({ target, candidates })
      continue
    }
    const art = backgroundPanel(image)
    const jpg = encodeJpeg(shrink(art, MAX_WIDTH), 82)
    const name = `${target.key}.jpg`
    index[target.key] = name
    const path = join(outDir, name)
    if (existsSync(path) && readFileSync(path).equals(jpg)) result.unchanged++
    else {
      writeFileSync(path, jpg)
      result.written++
    }
    result.picked.push({ target, source: source.base, size: `${art.width}×${art.height}`, candidates })
  }
  const indexText = `${JSON.stringify(index, null, 2)}\n`
  const indexPath = join(outDir, 'index.json')
  if (!existsSync(indexPath) || readFileSync(indexPath, 'utf8') !== indexText) writeFileSync(indexPath, indexText)
  for (const f of readdirSync(outDir)) {
    if (f.endsWith('.jpg') && !Object.values(index).includes(f)) {
      rmSync(join(outDir, f))
      result.removed++
    }
  }
  return result
}

/** The report of what was picked for each tree and what else fits, to correct the guesses by. */
export function backgroundReport(result: BackgroundResult): string {
  const lines = [
    '# Talent tree backgrounds',
    '',
    'Written by `npm run data:icons` (step 5 of `npm run update`). Nothing in the data names the',
    "trees' backgrounds, so they are found by name: see scripts/icons/treeBackgrounds.ts. When a pick",
    'is wrong, name the right texture in config/talent-backgrounds.json, for example',
    '`{ "spec-5": "Interface\\\\TalentFrame\\\\BarbarianTactics" }` (a tiled texture without its',
    '-TopLeft suffix), and run the step again.',
    '',
    `${result.textures} textures under Interface searched.`,
    '',
    '| Tree | Key | Picked | Size | Other candidates |',
    '| --- | --- | --- | --- | --- |',
  ]
  for (const { target, source, size, candidates } of result.picked) {
    const others = candidates
      .filter((c) => c.group.base !== source)
      .slice(0, 4)
      .map((c) => `\`${c.group.base}\` (${c.score})`)
      .join('<br>')
    lines.push(`| ${target.label} | ${target.key} | ${source ? `\`${source}\`` : 'none'} | ${size ?? ''} | ${others} |`)
  }
  lines.push('', '## Texture paths in the talent addon', '')
  if (!result.addonPaths.length) lines.push('None found.')
  for (const p of result.addonPaths.slice(0, 200)) lines.push(`- \`${p}\``)
  if (result.addonPaths.length > 200) lines.push(`- … and ${result.addonPaths.length - 200} more`)
  return `${lines.join('\n')}\n`
}
