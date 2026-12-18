import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import type { SpecRole } from '../../src/data/schema.ts'
import { decodeBlp, type Image } from './blp.ts'
import { encodePng } from './png.ts'
import { crop } from './treeBackgrounds.ts'

/** The roles, in the order the game shows them. */
export const ROLES: SpecRole[] = ['tank', 'healer', 'damage', 'support']

/** The group finder's role icons: one texture, a cell per role. */
export const ROLE_TEXTURE = 'Interface\\LFGFrame\\UI-LFG-ICON-ROLES.blp'

/** A cell of a texture: left, right, top and bottom, as fractions of its size (a texCoord). */
export type TexCoords = [number, number, number, number]

/** The game's GetTexCoordsForRole (FrameXML\LFGFrame.lua), used where the client's Lua doesn't say. */
export const DEFAULT_ROLE_COORDS: Record<string, TexCoords> = {
  TANK: [0, 19 / 64, 22 / 64, 41 / 64],
  HEALER: [20 / 64, 39 / 64, 1 / 64, 20 / 64],
  DAMAGER: [39 / 64, 58 / 64, 22 / 64, 41 / 64],
}

/** The names the client's Lua may give each role. */
const ROLE_KEYS: Record<SpecRole, string[]> = {
  tank: ['TANK'],
  healer: ['HEALER'],
  damage: ['DAMAGER', 'DAMAGE', 'DPS'],
  support: ['SUPPORT'],
}

/**
 * The support icon when the client has none: the base game has no support role. Rallying Cry is
 * the client's own art for rallying a group.
 */
export const SUPPORT_FALLBACK = 'Interface\\Icons\\Ability_Warrior_RallyingCry.blp'

/** The PNG of a role's icon in public/icons. */
export function roleIconFile(role: SpecRole): string {
  return `role_${role}.png`
}

const NUMBER = String.raw`\d+(?:\.\d+)?(?:\s*/\s*\d+(?:\.\d+)?)?`
const value = (expr: string) => expr.split('/').map(Number).reduce((a, b) => a / b)

/**
 * The cells GetTexCoordsForRole gives in the client's Lua: each `role == "X" then return l, r, t, b`
 * branch inside the function. Empty when the Lua doesn't define it.
 */
export function parseRoleCoords(lua: string): Record<string, TexCoords> {
  const out: Record<string, TexCoords> = {}
  const start = lua.search(/function\s+GetTexCoordsForRole\b/)
  if (start < 0) return out
  const end = lua.slice(start).search(/\n\s*end\b\s*(?:\n|$)/)
  const body = lua.slice(start, end < 0 ? undefined : start + end)
  const branch = new RegExp(String.raw`role\s*==\s*["'](\w+)["']\s*\)?\s*then\s+return\s+(${NUMBER})\s*,\s*(${NUMBER})\s*,\s*(${NUMBER})\s*,\s*(${NUMBER})`, 'g')
  for (const m of body.matchAll(branch)) out[m[1]!.toUpperCase()] = [value(m[2]!), value(m[3]!), value(m[4]!), value(m[5]!)]
  return out
}

/** A texCoord cell of an image, in whole pixels. */
export function cropCell(img: Image, [left, right, top, bottom]: TexCoords): Image {
  const x0 = Math.round(left * img.width)
  const y0 = Math.round(top * img.height)
  const width = Math.round(right * img.width) - x0
  const height = Math.round(bottom * img.height) - y0
  if (width <= 0 || height <= 0 || x0 + width > img.width || y0 + height > img.height) {
    throw new Error(`The cell ${[left, right, top, bottom].join(', ')} is outside the ${img.width}×${img.height} texture`)
  }
  return crop(img, x0, y0, width, height)
}

export interface RoleIconSource {
  search(mask: string): string[]
  read(inner: string): Uint8Array | undefined
}

export interface RoleIconResult {
  picked: { role: SpecRole; source?: string; size?: string; error?: string }[]
  written: number
  unchanged: number
  /** The cells the client's Lua gives, by role name, and the file. */
  luaCoords: Record<string, TexCoords>
  luaFile?: string
  /** Textures whose path names a role or support, to pick a better support icon from. */
  candidates: string[]
  /** Lines of the group finder's Lua that name a "SUPPORT" role. */
  supportLines: string[]
}

/**
 * Writes `<outDir>/role_<role>.png` for the four roles. Tank, healer and damage are cells of the
 * group finder's role texture, where the client's GetTexCoordsForRole (else the game's) puts them;
 * support is its cell if the client defines one, else a texture named for a support role, else
 * SUPPORT_FALLBACK. `overrides` names a role's texture (a path, used whole). A role whose texture
 * can't be read keeps the file it has.
 */
export function writeRoleIcons(client: RoleIconSource, outDir: string, overrides: Partial<Record<SpecRole, string>> = {}): RoleIconResult {
  const result: RoleIconResult = { picked: [], written: 0, unchanged: 0, luaCoords: {}, candidates: [], supportLines: [] }
  for (const path of client.search('Interface\\*.lua')) {
    if (!/lfg|role|group|finder|queue/i.test(path)) continue
    const data = client.read(path)
    if (!data) continue
    const lua = Buffer.from(data).toString('latin1')
    const coords = parseRoleCoords(lua)
    if (Object.keys(coords).length && !result.luaFile) {
      result.luaCoords = coords
      result.luaFile = path
    }
    for (const line of lua.split('\n')) {
      if (/["']SUPPORT["']/.test(line) && result.supportLines.length < 40) result.supportLines.push(`${path}: ${line.trim().slice(0, 200)}`)
    }
  }
  result.candidates = client
    .search('Interface\\*.blp')
    .filter((p) => /role|support/i.test(p.split('\\').at(-1)!))
    .sort()
  const coords = { ...DEFAULT_ROLE_COORDS, ...result.luaCoords }
  const supportTexture = result.candidates.find((p) => /support/i.test(p.split('\\').at(-1)!))

  let sheet: Image | undefined
  let sheetError: string | undefined
  const roleSheet = () => {
    if (!sheet && !sheetError) {
      const data = client.read(ROLE_TEXTURE)
      if (!data) sheetError = `${ROLE_TEXTURE} is in no archive`
      else
        try {
          sheet = decodeBlp(data)
        } catch (err) {
          sheetError = err instanceof Error ? err.message : String(err)
        }
    }
    if (!sheet) throw new Error(sheetError)
    return sheet
  }
  const whole = (path: string) => {
    const data = client.read(path)
    if (!data) throw new Error(`${path} is in no archive`)
    return decodeBlp(data)
  }

  mkdirSync(outDir, { recursive: true })
  for (const role of ROLES) {
    const key = ROLE_KEYS[role].find((k) => coords[k])
    let source: string
    let image: () => Image
    if (overrides[role]) {
      source = overrides[role]!
      image = () => whole(withBlp(source))
    } else if (key) {
      source = `${ROLE_TEXTURE.replace(/\.blp$/i, '')} (${key})`
      image = () => cropCell(roleSheet(), coords[key]!)
    } else if (role === 'support' && supportTexture) {
      source = supportTexture
      image = () => whole(supportTexture)
    } else {
      source = SUPPORT_FALLBACK
      image = () => whole(SUPPORT_FALLBACK)
    }
    let img: Image
    try {
      img = image()
    } catch (err) {
      result.picked.push({ role, source, error: err instanceof Error ? err.message : String(err) })
      continue
    }
    result.picked.push({ role, source, size: `${img.width}×${img.height}` })
    const png = encodePng(img)
    const path = join(outDir, roleIconFile(role))
    if (existsSync(path) && readFileSync(path).equals(png)) result.unchanged++
    else {
      writeFileSync(path, png)
      result.written++
    }
  }
  return result
}

const withBlp = (path: string) => (/\.blp$/i.test(path) ? path : `${path}.blp`)

/** reports/role-icons.md: where each role's icon came from, and what else the client has. */
export function roleIconReport(result: RoleIconResult): string {
  const lines = [
    '# Role icons',
    '',
    'Written by `npm run data:icons` (step 5 of `npm run update`): `public/icons/role_<role>.png`, cut from',
    'the group finder\'s role texture where the client\'s `GetTexCoordsForRole` (else the game\'s) puts each',
    'role. To use another texture for a role, name it in `config/role-icons.json`, e.g.',
    '`{ "support": "Interface\\\\Icons\\\\Spell_Holy_PowerInfusion" }`.',
    '',
    '| Role | Source | Size |',
    '| --- | --- | --- |',
    ...result.picked.map((p) => `| ${p.role} | \`${p.source ?? ''}\` | ${p.size ?? `not written: ${p.error}`} |`),
    '',
    '## GetTexCoordsForRole in the client',
    '',
    ...(result.luaFile
      ? [`\`${result.luaFile}\`:`, '', ...Object.entries(result.luaCoords).map(([k, c]) => `- ${k}: ${c.map((n) => Math.round(n * 64 * 100) / 100 + '/64').join(', ')}`)]
      : ['Not found in the group finder\'s Lua; the game\'s cells are used.']),
    '',
    '## Textures named for a role or support',
    '',
    ...(result.candidates.length ? result.candidates.map((c) => `- \`${c}\``) : ['None.']),
    '',
    '## Lua lines naming a "SUPPORT" role',
    '',
    ...(result.supportLines.length ? result.supportLines.map((l) => `- \`${l.replace(/`/g, "'")}\``) : ['None.']),
    '',
  ]
  return lines.join('\n')
}
