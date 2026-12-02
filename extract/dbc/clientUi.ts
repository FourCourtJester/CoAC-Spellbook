import type { ClientArchives } from './clientArchives.ts'

/** Class colours and icons from the client's interface code and icon folder. */
export interface ClientUi {
  /** Colour of each class, by class token ("BARBARIAN"), as #rrggbb. */
  classColors: Record<string, string>
  /** Icon of each class (an Interface\Icons name), by class token. */
  classIcons: Record<string, string>
  /**
   * The game's own texts for the character sheet's stat tooltips: global strings such as
   * CR_HIT_MELEE_TOOLTIP, by name, as format strings ("%.2f%%").
   */
  tooltipStrings?: Record<string, string>
  /** Other interface lines about hit and caps ("file:line: text"), for writing tooltips like the game's. */
  tooltipSnippets?: string[]
}

/** Names of the global strings the stat tooltips use. */
const TOOLTIP_STRING =
  /TOOLTIP|^CR_|^STAT_|RATING|PAPERDOLL|^RESILIENCE|^MANA_REGEN|^SPELL_PENETRATION|^ARMOR_PEN|^EXPERTISE|^DEFENSE|^WEAPON_SKILL|^PLAYERSTAT/
/** Lines worth a look elsewhere: CoAC's own additions to those tooltips. */
const TOOLTIP_SNIPPET = /never miss|chance to hit|off-hand hit|raid boss|hit ?cap|required to/i
/** Where the client sets out its caps: the lines after are kept too. */
const CAP_BLOCK = /hit ?caps?\b|HIT_CAP/i
const CAP_BLOCK_LINES = 20

/**
 * Reads the stat tooltip texts from the client's Lua files: global string assignments
 * (`CR_HIT_MELEE_TOOLTIP = "...";`) with a matching name, and any other line mentioning hit or
 * caps, with where it was found.
 */
export function parseTooltipStrings(files: { name: string; text: string }[]): {
  tooltipStrings: Record<string, string>
  tooltipSnippets: string[]
} {
  const tooltipStrings: Record<string, string> = {}
  const tooltipSnippets: string[] = []
  const assignment = /^\s*([A-Z][A-Z0-9_]*)\s*=\s*"((?:[^"\\]|\\.)*)"\s*;?\s*$/
  for (const { name, text } of files) {
    const lines = text.split(/\r?\n/)
    let keepUntil = -1
    lines.forEach((line, i) => {
      const m = assignment.exec(line)
      if (m && TOOLTIP_STRING.test(m[1]!)) tooltipStrings[m[1]!] ??= m[2]!.replace(/\\n/g, '\n').replace(/\\"/g, '"')
      else if (i <= keepUntil || TOOLTIP_SNIPPET.test(line)) {
        if (line.trim()) tooltipSnippets.push(`${name}:${i + 1}: ${line.trim().slice(0, 400)}`)
        if (CAP_BLOCK.test(line) && i > keepUntil) keepUntil = i + CAP_BLOCK_LINES
      }
    })
  }
  return { tooltipStrings, tooltipSnippets }
}

const hex = (v: number) =>
  Math.round(Math.max(0, Math.min(1, v)) * 255)
    .toString(16)
    .padStart(2, '0')

/**
 * Reads class colours from the client's Lua files: entries of a class colour table such as
 * RAID_CLASS_COLORS, written `["BARBARIAN"] = { r = 0.78, g = 0.61, b = 0.43 }` or
 * `["BARBARIAN"] = CreateColor(0.78, 0.61, 0.43)`. Files that name a CLASS_COLORS table come first,
 * so their colours win over any other table with the same shape.
 */
export function parseClassColors(files: { name: string; text: string }[]): Record<string, string> {
  const colors: Record<string, string> = {}
  const tableEntry = /\[\s*["']([A-Z_]+)["']\s*\]\s*=\s*\{\s*r\s*=\s*([\d.]+)\s*,\s*g\s*=\s*([\d.]+)\s*,\s*b\s*=\s*([\d.]+)/g
  const createColor = /\[\s*["']([A-Z_]+)["']\s*\]\s*=\s*CreateColor\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/g
  const ordered = [...files].sort((a, b) => Number(/CLASS_COLORS/.test(b.text)) - Number(/CLASS_COLORS/.test(a.text)))
  for (const { text } of ordered) {
    for (const re of [tableEntry, createColor]) {
      for (const m of text.matchAll(re)) {
        const token = m[1]!
        if (colors[token] === undefined) colors[token] = `#${hex(Number(m[2]))}${hex(Number(m[3]))}${hex(Number(m[4]))}`
      }
    }
  }
  return colors
}

/** "ClassIcon_WitchDoctor" -> "WITCHDOCTOR", to match class tokens. */
export function classIconToken(iconName: string): string {
  return iconName
    .replace(/^ClassIcon_/i, '')
    .replace(/[^A-Za-z]/g, '')
    .toUpperCase()
}

/** Scans the client's archives for class colours and class icons. */
export function scanClientUi(client: ClientArchives): ClientUi {
  const allLua = client
    .search('Interface\\*.lua')
    .map((name) => ({ name, data: client.read(name)?.data }))
    .filter((f): f is { name: string; data: Uint8Array } => f.data !== undefined)
    .map(({ name, data }) => ({ name, text: Buffer.from(data).toString('utf8') }))
  const lua = allLua.filter((f) => /CLASS_COLORS|CreateColor|\br\s*=\s*[\d.]+\s*,\s*g\s*=/.test(f.text))
  const classIcons: Record<string, string> = {}
  for (const path of client.search('Interface\\Icons\\ClassIcon_*')) {
    const name = path.split('\\').at(-1)!.replace(/\.blp$/i, '')
    classIcons[classIconToken(name)] ??= name
  }
  return { classColors: parseClassColors(lua), classIcons, ...parseTooltipStrings(allLua) }
}
