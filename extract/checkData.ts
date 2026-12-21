/**
 * The checks CI runs on the committed data: the files the manifest lists are there, every file
 * carries the schema version this checkout's schema/ describes and the manifest's dataVersion, the
 * manifest's counts are right, and no local or client file is tracked.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { AURA_SCHEMA_VERSION } from '../schema/auraSchema.ts'
import { SCHEMA_VERSION } from '../schema/schema.ts'
import { SPELL_SCHEMA_VERSION } from '../schema/spellSchema.ts'

export interface CheckResult {
  errors: string[]
  warnings: string[]
}

/** The schema version each data file must carry, by its key in the manifest's `files`. */
const FILE_SCHEMAS: Record<string, number> = {
  items: SCHEMA_VERSION,
  spells: SPELL_SCHEMA_VERSION,
  auras: AURA_SCHEMA_VERSION,
}

/** Files that must never be committed (see CLAUDE.md): local settings, client files, probe output. */
const FORBIDDEN: [RegExp, string][] = [
  [/^work\//, 'local working files'],
  [/(^|\/)local\.json$/, 'local settings'],
  [/\.(dbc|mpq|blp|db2)$/i, 'a client file'],
  [/-probe\.txt$/, 'probe output'],
  [/(^|\/)role-textures\//, 'dumped client UI'],
  [/^data\/.*\.(zip|sql)$/, 'a server archive or dump'],
]

type Json = Record<string, unknown>

function readJson(path: string, errors: string[]): Json | undefined {
  try {
    return JSON.parse(readFileSync(path, 'utf8')) as Json
  } catch (e) {
    errors.push(`${path}: ${e instanceof Error ? e.message : String(e)}`)
    return undefined
  }
}

/** Checks `dataDir` (normally `data`) against the schema, with item icons looked up in `iconDir`. */
export function checkData(dataDir: string, iconDir: string): CheckResult {
  const errors: string[] = []
  const warnings: string[] = []
  const manifestPath = join(dataDir, 'manifest.json')
  const manifest = readJson(manifestPath, errors)
  if (!manifest) return { errors, warnings }

  if (manifest.schemaVersion !== SCHEMA_VERSION)
    errors.push(`${manifestPath}: schemaVersion ${String(manifest.schemaVersion)}, but schema/schema.ts is at ${SCHEMA_VERSION}`)
  const dataVersion = manifest.dataVersion
  if (typeof dataVersion !== 'string' || !/^[0-9a-f]{16}$/.test(dataVersion))
    errors.push(`${manifestPath}: dataVersion ${JSON.stringify(dataVersion)} isn't 16 hex digits`)

  const files = (manifest.files ?? {}) as Record<string, string>
  if (!files.items) errors.push(`${manifestPath}: lists no items file`)
  for (const [key, name] of Object.entries(files)) {
    const path = join(dataDir, name)
    if (!existsSync(path)) {
      errors.push(`${manifestPath}: lists ${name}, which isn't there`)
      continue
    }
    const file = readJson(path, errors)
    if (!file) continue
    const expected = FILE_SCHEMAS[key]
    if (expected === undefined) warnings.push(`${manifestPath}: no schema version known for "${key}"`)
    else if (file.schemaVersion !== expected)
      errors.push(`${path}: schemaVersion ${String(file.schemaVersion)}, but the schema is at ${expected}`)
    if (file.dataVersion !== dataVersion)
      errors.push(`${path}: dataVersion ${String(file.dataVersion)}, but the manifest has ${String(dataVersion)}`)
    if (file.release !== manifest.release)
      errors.push(`${path}: release ${String(file.release)}, but the manifest has ${String(manifest.release)}`)
    if (key === 'items') checkItems(path, file, manifest, iconDir, errors, warnings)
  }
  return { errors, warnings }
}

function checkItems(path: string, file: Json, manifest: Json, iconDir: string, errors: string[], warnings: string[]) {
  const items = file.items
  if (!Array.isArray(items)) {
    errors.push(`${path}: items isn't a list`)
    return
  }
  const counts = (manifest.counts ?? {}) as Record<string, unknown>
  const lists: Record<string, unknown> = { items, enchants: file.enchants ?? [], consumables: file.consumables ?? [] }
  for (const [key, list] of Object.entries(lists)) {
    const length = Array.isArray(list) ? list.length : undefined
    if (counts[key] !== length) errors.push(`manifest counts ${String(counts[key])} ${key}, but ${path} has ${String(length)}`)
  }

  const ids = new Set<number>()
  const icons = existsSync(iconDir) ? new Set(readdirSync(iconDir)) : new Set<string>()
  const missingIcons = new Set<string>()
  for (const item of items as Json[]) {
    if (typeof item.id !== 'number' || typeof item.name !== 'string') {
      errors.push(`${path}: an item without a numeric id and a name: ${JSON.stringify(item).slice(0, 80)}`)
      continue
    }
    if (ids.has(item.id)) errors.push(`${path}: item ${item.id} appears twice`)
    ids.add(item.id)
    if (typeof item.icon === 'string' && !icons.has(`${item.icon.toLowerCase()}.png`)) missingIcons.add(item.icon)
  }
  if (missingIcons.size)
    warnings.push(`${missingIcons.size} item icons aren't in ${iconDir}/ (the sites show a question mark): ${[...missingIcons].slice(0, 10).join(', ')}`)
}

/** Paths among `tracked` (as `git ls-files` lists them) that must never be committed. */
export function forbiddenFiles(tracked: string[]): string[] {
  return tracked.flatMap((path) => {
    const hit = FORBIDDEN.find(([pattern]) => pattern.test(path))
    return hit ? [`${path} is ${hit[1]} and must not be committed`] : []
  })
}
