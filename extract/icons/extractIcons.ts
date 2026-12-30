import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { CONSUMABLE_SLOT_ICONS } from '../../schema/consumableIcons.ts'
import type { ItemDataFile } from '../../schema/schema.ts'
import type { SpellDataFile } from '../../schema/spellSchema.ts'
import { decodeBlp } from './blp.ts'
import { encodePng } from './png.ts'

/** The icon the game shows for an item with a missing icon; the site falls back to it too. */
export const FALLBACK_ICON = 'INV_Misc_QuestionMark'

/** The character sheet's empty-slot pictures, from Interface\PaperDoll (the back slot uses the chest's). */
export const PAPERDOLL_ICONS = [
  'UI-PaperDoll-Slot-Head',
  'UI-PaperDoll-Slot-Neck',
  'UI-PaperDoll-Slot-Shoulder',
  'UI-PaperDoll-Slot-Chest',
  'UI-PaperDoll-Slot-Wrists',
  'UI-PaperDoll-Slot-Hands',
  'UI-PaperDoll-Slot-Waist',
  'UI-PaperDoll-Slot-Legs',
  'UI-PaperDoll-Slot-Feet',
  'UI-PaperDoll-Slot-Finger',
  'UI-PaperDoll-Slot-Trinket',
  'UI-PaperDoll-Slot-MainHand',
  'UI-PaperDoll-Slot-SecondaryHand',
  'UI-PaperDoll-Slot-Ranged',
  // The back slot: a dedicated picture if CoAC's client has one, else a cloak icon shown greyed.
  'UI-PaperDoll-Slot-Back',
  'INV_Misc_Cape_02',
]

/** Enchanting's icon: the gear slots' enchant buttons, and enchants without an icon of their own. */
export const ENCHANTING_ICON = 'Trade_Engraving'

/** Where an icon is in the client: the icons folder, or the character sheet's folder. */
export function iconPath(name: string): string {
  return name.startsWith('UI-PaperDoll-') ? `Interface\\PaperDoll\\${name}.blp` : `Interface\\Icons\\${name}.blp`
}

/**
 * Every icon the site shows: items, the items they refer to (materials, tokens, set pieces), and
 * the class, spec and race icons of the character creator, the planner's talent icons, enchants,
 * and consumables with the icons standing in for their empty slots.
 * With `spells`, also each spell's icon in spells.json, for simulators.
 */
export function iconNames(
  file: Pick<ItemDataFile, 'items' | 'itemRefs' | 'characters' | 'enchants' | 'consumables'>,
  spells?: Pick<SpellDataFile, 'spells'>,
  preview?: Pick<ItemDataFile, 'items' | 'itemRefs' | 'enchants' | 'consumables'>,
): string[] {
  const names = new Map<string, string>()
  const add = (icon: string | undefined) => {
    if (icon && !names.has(icon.toLowerCase())) names.set(icon.toLowerCase(), icon)
  }
  add(FALLBACK_ICON)
  for (const name of PAPERDOLL_ICONS) add(name)
  add(ENCHANTING_ICON)
  for (const part of preview ? [file, preview] : [file]) {
    for (const item of part.items) add(item.icon)
    for (const ref of Object.values(part.itemRefs ?? {})) add(ref.icon)
    for (const enchant of part.enchants ?? []) add(enchant.icon)
    for (const consumable of part.consumables ?? []) add(consumable.icon)
  }
  for (const cls of file.characters?.classes ?? []) {
    add(cls.icon)
    for (const spec of cls.specs ?? []) add(spec.icon)
    for (const talent of cls.talents ?? []) add(talent.icon)
  }
  for (const race of file.characters?.races ?? []) add(race.icon)
  for (const name of Object.values(CONSUMABLE_SLOT_ICONS)) add(name)
  for (const spell of Object.values(spells?.spells ?? {})) add(spell.icon)
  return [...names.values()].sort()
}

/** The file name of an icon: lower case, as the site asks for it and GitHub Pages is case-sensitive. */
export function iconFile(name: string): string {
  return `${name.toLowerCase()}.png`
}

export interface IconResult {
  written: number
  unchanged: number
  /** Files kept though the data no longer uses them. */
  unused: number
  missing: string[]
  failed: { name: string; error: string }[]
}

/**
 * Writes `<outDir>/<name>.png` for each icon, reading `Interface\Icons\<name>.blp` with `read`.
 * Files whose bytes are unchanged are left alone, so git sees only real changes. PNGs for icons no
 * longer used are kept, since sites on an older data version still link to them, and counted,
 * except the files in `others` (written by another step).
 */
export function writeIcons(
  names: string[],
  read: (inner: string) => Uint8Array | undefined,
  outDir: string,
  others: Iterable<string> = [],
): IconResult {
  mkdirSync(outDir, { recursive: true })
  const result: IconResult = { written: 0, unchanged: 0, unused: 0, missing: [], failed: [] }
  const used = new Set<string>(others)
  for (const name of names) {
    const blp = read(iconPath(name))
    if (!blp) {
      result.missing.push(name)
      continue
    }
    let png: Buffer
    try {
      png = encodePng(decodeBlp(blp))
    } catch (err) {
      result.failed.push({ name, error: err instanceof Error ? err.message : String(err) })
      continue
    }
    const file = iconFile(name)
    used.add(file)
    const path = join(outDir, file)
    if (existsSync(path) && readFileSync(path).equals(png)) {
      result.unchanged++
      continue
    }
    writeFileSync(path, png)
    result.written++
  }
  for (const file of readdirSync(outDir)) {
    if (file.endsWith('.png') && !used.has(file)) result.unused++
  }
  return result
}
