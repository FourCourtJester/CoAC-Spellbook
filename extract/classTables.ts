/**
 * The server's C++ tables of class spells, rank progression, custom resources and rotation rules
 * (src/server/coa), for spells.json. Each is a `constexpr std::array<Struct, N> Name = {{ {...}, ... }};`
 * or a `constexpr Struct Name[] = { {...}, ... };`, so rows are read by the struct's field order,
 * with its defaults for fields a row leaves out.
 */
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { ClassTables, CppRow } from '../../src/data/spellSchema.ts'

export const CLASS_DATA = 'src/server/coa/AscensionCustomClassData.h'
export const PROGRESSION_DATA = 'src/server/coa/AscensionSpellProgressionData.h'
export const RESOURCE_DATA = 'src/server/coa/AscensionCustomResourceData.h'
/** The one-button `.rotation` command's rules, and the header declaring their struct. */
export const ROTATION_DATA = 'src/server/coa/CoARotationData.h'
export const ROTATION_ASSIST = 'src/server/coa/CoARotationAssist.h'

type Value = number | string | boolean

/** `ClassId` -> `classId`. */
const camel = (name: string) => name[0]!.toLowerCase() + name.slice(1)

/** A number, a bool, an enum value (`ResourceGainEvent::Cast` -> "Cast") or a string literal. */
function value(text: string): Value | undefined {
  const t = text.trim()
  if (/^-?\d+$/.test(t)) return Number(t)
  if (t === 'true' || t === 'false') return t === 'true'
  const str = /^"((?:[^"\\]|\\.)*)"$/.exec(t)
  if (str) return str[1]!.replace(/\\(.)/g, '$1')
  const named = /^(?:\w+::)*(\w+)$/.exec(t)
  return named ? named[1] : undefined
}

/** Splits on commas outside string literals. */
function fields(text: string): string[] {
  return [...text.matchAll(/(?:"(?:[^"\\]|\\.)*"|[^,"])+/g)].map((m) => m[0]).filter((s) => s.trim())
}

/** The fields of each struct in `source`, in order, with their defaults. */
function structs(source: string): Map<string, { name: string; default?: Value }[]> {
  const out = new Map<string, { name: string; default?: Value }[]>()
  for (const m of source.matchAll(/struct\s+(\w+)\s*\{([^}]*)\}\s*;/g)) {
    const list: { name: string; default?: Value }[] = []
    for (const decl of m[2]!.replace(/\/\/[^\n]*/g, '').split(';')) {
      const f = /(\w+)\s*(?:=\s*([^=]+))?$/.exec(decl.trim())
      if (!f || !decl.trim()) continue
      const d = f[2] === undefined ? undefined : value(f[2])
      list.push({ name: camel(f[1]!), ...(d !== undefined && { default: d }) })
    }
    out.set(m[1]!, list)
  }
  return out
}

/** Where the braces opened at `open` close, skipping string literals; the end of `source` if never. */
function closing(source: string, open: number): number {
  let depth = 0
  for (let i = open; i < source.length; i++) {
    const c = source[i]
    if (c === '"') {
      while (++i < source.length && source[i] !== '"') if (source[i] === '\\') i++
    } else if (c === '{') depth++
    else if (c === '}' && --depth === 0) return i
  }
  return source.length
}

/**
 * The rows of the array `name` in a header, each under its struct's field names in camelCase.
 * The struct is looked for in `structSource` (the header itself unless given). Undefined when the
 * header has no such array.
 */
export function readCppArray(source: string, name: string, structSource = source): CppRow[] | undefined {
  const decl =
    new RegExp(`std::array<\\s*(\\w+)\\s*,\\s*\\d+\\s*>\\s+${name}\\s*=\\s*\\{`).exec(source) ??
    new RegExp(`\\b(\\w+)\\s+${name}\\s*\\[\\s*\\d*\\s*\\]\\s*=\\s*\\{`).exec(source)
  if (!decl) return undefined
  const layout = structs(structSource).get(decl[1]!)
  if (!layout) throw new Error(`${name}: no struct ${decl[1]} in the header`)
  const open = decl.index + decl[0].length - 1
  const body = source.slice(open + 1, closing(source, open)).replace(/\/\/[^\n]*/g, '')
  const rows: CppRow[] = []
  for (const m of body.matchAll(/\{((?:[^{}"]|"(?:[^"\\]|\\.)*")*)\}/g)) {
    const given = fields(m[1]!).map(value)
    if (given.length > layout.length) throw new Error(`${name}: a row has more fields than ${decl[1]}: {${m[1]}}`)
    const row: CppRow = {}
    layout.forEach((f, i) => {
      const v = i < given.length ? given[i] : f.default
      if (v === undefined) throw new Error(`${name}: a row leaves out ${f.name}, which has no default: {${m[1]}}`)
      row[f.name] = v
    })
    rows.push(row)
  }
  return rows
}

/**
 * The tables from a server checkout. A header the checkout lacks leaves its tables out, and so
 * does a header that no longer declares the array.
 */
export function readClassTables(serverDir: string): ClassTables {
  const read = (path: string) => (existsSync(join(serverDir, path)) ? readFileSync(join(serverDir, path), 'utf8') : undefined)
  const out: ClassTables = {}
  const classData = read(CLASS_DATA)
  const classSpells = classData && readCppArray(classData, 'ClassSpells')
  if (classSpells) out.classSpells = classSpells
  const progressionData = read(PROGRESSION_DATA)
  const progression = progressionData && readCppArray(progressionData, 'Ranks')
  if (progression) out.progression = progression
  const resourceData = read(RESOURCE_DATA)
  if (resourceData) {
    const resources: NonNullable<ClassTables['resources']> = {}
    const arrays = {
      displays: 'ResourceDisplays',
      thresholds: 'ResourceThresholdRules',
      gains: 'ResourceGainRules',
      nativePowerGains: 'NativePowerGainRules',
      costs: 'ResourceCostRules',
    } as const
    for (const [key, array] of Object.entries(arrays) as [keyof typeof arrays, string][]) {
      const rows = readCppArray(resourceData, array)
      if (rows) resources[key] = rows
    }
    out.resources = resources
  }
  const rotationData = read(ROTATION_DATA)
  const rotationAssist = read(ROTATION_ASSIST)
  const rotationRules = rotationData && rotationAssist && readCppArray(rotationData, 'Rules', rotationAssist)
  if (rotationRules) out.rotationRules = rotationRules
  return out
}

/** Spell ID columns in the resource tables; `firstSpellId`..`lastSpellId` spans are added apart. */
const RESOURCE_SPELL_FIELDS = ['spellId', 'resourceSpellId', 'thresholdSpellId', 'requiredAuraSpellId', 'forbiddenAuraSpellId', 'amountSpellId', 'preserveCostAuraSpellId']

/**
 * Every spell the tables name, to start spells.json's closure from: class spells up to `maxLevel`,
 * every rank in the progression (ranks above it too: a simulator picks the rank by level), and the
 * resource tables' spells, each ID of a first-to-last span included.
 */
export function classTableSpells(tables: ClassTables, maxLevel: number): number[] {
  const out = new Set<number>()
  const add = (v: Value | undefined) => {
    if (typeof v === 'number' && v > 0) out.add(v)
  }
  for (const r of tables.classSpells ?? []) if (Number(r.requiredLevel) <= maxLevel) add(r.spellId)
  for (const r of tables.progression ?? []) {
    add(r.firstSpellId)
    add(r.spellId)
  }
  for (const rows of Object.values(tables.resources ?? {})) {
    for (const r of rows) {
      for (const f of RESOURCE_SPELL_FIELDS) add(r[f])
      const first = Number(r.firstSpellId)
      const last = Number(r.lastSpellId)
      if (first > 0 && last >= first) for (let id = first; id <= last; id++) add(id)
    }
  }
  return [...out]
}
