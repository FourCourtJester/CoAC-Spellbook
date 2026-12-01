import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import type { ItemDataFile } from '../../src/data/schema.ts'
import { decodeBlp } from './blp.ts'
import { encodePng } from './png.ts'

/** The icon the game shows for an item with a missing icon; the site falls back to it too. */
export const FALLBACK_ICON = 'INV_Misc_QuestionMark'

/**
 * Every icon the site shows: items, the items they refer to (materials, tokens, set pieces), and
 * the class, spec and race icons of the character creator.
 */
export function iconNames(file: Pick<ItemDataFile, 'items' | 'itemRefs' | 'characters'>): string[] {
  const names = new Map<string, string>()
  const add = (icon: string | undefined) => {
    if (icon && !names.has(icon.toLowerCase())) names.set(icon.toLowerCase(), icon)
  }
  add(FALLBACK_ICON)
  for (const item of file.items) add(item.icon)
  for (const ref of Object.values(file.itemRefs ?? {})) add(ref.icon)
  for (const cls of file.characters?.classes ?? []) {
    add(cls.icon)
    for (const spec of cls.specs ?? []) add(spec.icon)
  }
  for (const race of file.characters?.races ?? []) add(race.icon)
  return [...names.values()].sort()
}

/** The file name of an icon: lower case, as the site asks for it and GitHub Pages is case-sensitive. */
export function iconFile(name: string): string {
  return `${name.toLowerCase()}.png`
}

export interface IconResult {
  written: number
  unchanged: number
  removed: number
  missing: string[]
  failed: { name: string; error: string }[]
}

/**
 * Writes `<outDir>/<name>.png` for each icon, reading `Interface\Icons\<name>.blp` with `read`.
 * Files whose bytes are unchanged are left alone, so git sees only real changes, and PNGs for
 * icons no longer used are removed.
 */
export function writeIcons(
  names: string[],
  read: (inner: string) => Uint8Array | undefined,
  outDir: string,
): IconResult {
  mkdirSync(outDir, { recursive: true })
  const result: IconResult = { written: 0, unchanged: 0, removed: 0, missing: [], failed: [] }
  const keep = new Set<string>()
  for (const name of names) {
    const blp = read(`Interface\\Icons\\${name}.blp`)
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
    keep.add(file)
    const path = join(outDir, file)
    if (existsSync(path) && readFileSync(path).equals(png)) {
      result.unchanged++
      continue
    }
    writeFileSync(path, png)
    result.written++
  }
  for (const file of readdirSync(outDir)) {
    if (file.endsWith('.png') && !keep.has(file)) {
      rmSync(join(outDir, file))
      result.removed++
    }
  }
  return result
}
