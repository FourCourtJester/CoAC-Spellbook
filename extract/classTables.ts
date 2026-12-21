/**
 * The server's C++ tables of class spells, trainer offers, rank progression, custom resources, rotation rules,
 * talent replacements and taught abilities (src/server/coa, modules/mod-spellbook), for spells.json. Each is a `constexpr std::array<Struct, N> Name = {{ {...}, ... }};`
 * or a `constexpr Struct Name[] = { {...}, ... };`, so rows are read by the struct's field order,
 * with its defaults for fields a row leaves out.
 */
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { ClassTables, CppRow, TalentReplacement, TaughtAbility } from '../../src/data/spellSchema.ts'

export const CLASS_DATA = 'src/server/coa/AscensionCustomClassData.h'
export const PROGRESSION_DATA = 'src/server/coa/AscensionSpellProgressionData.h'
export const RESOURCE_DATA = 'src/server/coa/AscensionCustomResourceData.h'
/** The one-button `.rotation` command's rules, and the header declaring their struct. */
export const ROTATION_DATA = 'src/server/coa/CoARotationData.h'
export const ROTATION_ASSIST = 'src/server/coa/CoARotationAssist.h'
/** Spells a spec's talent swaps for another, by level, and spells a spec is taught with another. */
export const TALENT_REPLACEMENT_DATA = 'src/server/coa/AscensionTalentReplacementData.h'
export const TAUGHT_ABILITY_DATA = 'src/server/coa/AscensionTaughtAbilityData.h'
/** The spells, skills and proficiencies the live realm's custom classes are given at login. */
export const LIVE_BASELINE_DATA = 'src/server/coa/AscensionLiveBaselineData.h'
/** Class trainer offers the generated class data never resolved (the Ranger's Weapon Crafts). */
export const TRAINER_OFFER_DATA = 'modules/mod-spellbook/src/SpellbookOfferData.h'

type Value = number | string | boolean
/** A row with nested rows where a field is a `std::array` of another struct. */
type NestedRow = { [field: string]: Value | NestedRow[] }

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

interface Field {
  name: string
  default?: Value
  /** For a `std::array<Struct, N>` field, the struct its elements are. */
  of?: string
}

/** The fields of each struct in `source`, in order, with their defaults. */
function structs(source: string): Map<string, Field[]> {
  const out = new Map<string, Field[]>()
  for (const m of source.matchAll(/struct\s+(\w+)\s*\{([^}]*)\}\s*;/g)) {
    const list: Field[] = []
    for (const decl of m[2]!.replace(/\/\/[^\n]*/g, '').split(';')) {
      const f = /(\w+)\s*(?:=\s*([^=]+))?$/.exec(decl.trim())
      if (!f || !decl.trim()) continue
      const d = f[2] === undefined ? undefined : value(f[2])
      const of = /std::array<\s*(\w+)\s*,/.exec(decl)?.[1]
      list.push({ name: camel(f[1]!), ...(d !== undefined && { default: d }), ...(of && { of }) })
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

/** The comma-separated items of `text`, split outside braces and string literals. */
function items(text: string): string[] {
  const out: string[] = []
  let depth = 0
  let start = 0
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (c === '"') {
      while (++i < text.length && text[i] !== '"') if (text[i] === '\\') i++
    } else if (c === '{') depth++
    else if (c === '}') depth--
    else if (c === ',' && depth === 0) {
      out.push(text.slice(start, i))
      start = i + 1
    }
  }
  out.push(text.slice(start))
  return out.map((t) => t.trim()).filter(Boolean)
}

/** `{ ... }` without its braces; undefined when `text` isn't one braced item. */
function unbrace(text: string): string | undefined {
  const t = text.trim()
  return t.startsWith('{') && closing(t, 0) === t.length - 1 ? t.slice(1, -1) : undefined
}

/**
 * The rows of a braced list: `{ {row}, {row} }`, or `{{ {row}, {row} }}` as a std::array is
 * written, each under `struct`'s field names.
 */
function rowsOf(text: string, struct: string, layouts: Map<string, Field[]>, name: string): NestedRow[] {
  const layout = layouts.get(struct)
  if (!layout) throw new Error(`${name}: no struct ${struct} in the header`)
  let list = items(text)
  const inner = list.length === 1 ? unbrace(list[0]!) : undefined
  if (inner !== undefined && items(inner).every((r) => unbrace(r) !== undefined)) list = items(inner)
  return list.map((item) => {
    const body = unbrace(item)
    if (body === undefined) throw new Error(`${name}: expected a {row}, found ${item}`)
    const given = items(body)
    if (given.length > layout.length) throw new Error(`${name}: a row has more fields than ${struct}: {${body}}`)
    const row: NestedRow = {}
    layout.forEach((f, i) => {
      const text = given[i]
      if (text !== undefined && f.of) {
        row[f.name] = rowsOf(unbrace(text) ?? '', f.of, layouts, name)
        return
      }
      const v = text !== undefined ? value(text) : f.default
      if (v === undefined) throw new Error(`${name}: a row leaves out ${f.name}, which has no default: {${body}}`)
      row[f.name] = v
    })
    return row
  })
}

function readRows(source: string, name: string, structSource: string): NestedRow[] | undefined {
  const decl =
    new RegExp(`std::array<\\s*(\\w+)\\s*,\\s*\\d+\\s*>\\s+${name}\\s*=\\s*\\{`).exec(source) ??
    new RegExp(`\\b(\\w+)\\s+${name}\\s*\\[\\s*\\d*\\s*\\]\\s*=\\s*\\{`).exec(source)
  if (!decl) return undefined
  const open = decl.index + decl[0].length - 1
  const body = source.slice(open + 1, closing(source, open)).replace(/\/\/[^\n]*/g, '')
  return rowsOf(body, decl[1]!, structs(structSource), name)
}

/**
 * The rows of the array `name` in a header, each under its struct's field names in camelCase.
 * The struct is looked for in `structSource` (the header itself unless given). Undefined when the
 * header has no such array.
 */
export function readCppArray(source: string, name: string, structSource = source): CppRow[] | undefined {
  const rows = readRows(source, name, structSource)
  if (rows?.some((r) => Object.values(r).some(Array.isArray))) throw new Error(`${name}: rows have nested arrays`)
  return rows as CppRow[] | undefined
}

/**
 * `TalentReplacements`: each row with its ranks, leaving out empty ranks (spell 0), and
 * requiresAura and minAuraStacks unless the row sets them.
 */
export function readTalentReplacements(source: string): TalentReplacement[] | undefined {
  return readRows(source, 'TalentReplacements', source)?.map((r) => {
    const { requiresAura, minAuraStacks, ranks, ...rest } = r
    return {
      ...(rest as Omit<TalentReplacement, 'ranks'>),
      ranks: (ranks as NestedRow[]).filter((k) => Number(k.spellId) > 0) as TalentReplacement['ranks'],
      ...(requiresAura === true && { requiresAura }),
      ...(Number(minAuraStacks) > 0 && { minAuraStacks: Number(minAuraStacks) }),
    }
  })
}

/**
 * The proficiency spells each custom class is given at login (`AscensionLiveBaseline::Proficiencies`).
 * The server teaches these and takes away any other proficiency a class's talents don't grant
 * (AscensionCompat's SynchronizeProficiencies), so a weapon skill such as Thrown can come from here
 * alone. Undefined when the checkout lacks the header or the array.
 */
export function readBaselineProficiencies(serverDir: string): { classId: number; spellId: number }[] | undefined {
  const path = join(serverDir, LIVE_BASELINE_DATA)
  if (!existsSync(path)) return undefined
  return readCppArray(readFileSync(path, 'utf8'), 'Proficiencies')?.map((r) => ({
    classId: Number(r.classId),
    spellId: Number(r.spellId),
  }))
}

/**
 * The proficiency spells talents teach (`TalentProficiencies`): talent spell -> proficiency spells,
 * such as Shieldlord's Strength teaching two-handed maces. The server keeps these when it takes away
 * proficiencies a class isn't given. Undefined when the checkout lacks the header or the array.
 */
export function readTalentProficiencies(serverDir: string): Map<number, number[]> | undefined {
  const path = join(serverDir, CLASS_DATA)
  if (!existsSync(path)) return undefined
  const rows = readCppArray(readFileSync(path, 'utf8'), 'TalentProficiencies')
  if (!rows) return undefined
  const out = new Map<number, number[]>()
  for (const r of rows) {
    const talent = Number(r.talentSpellId)
    out.set(talent, [...(out.get(talent) ?? []), Number(r.proficiencySpellId)])
  }
  return out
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
  const replacementData = read(TALENT_REPLACEMENT_DATA)
  const talentReplacements = replacementData && readTalentReplacements(replacementData)
  if (talentReplacements) out.talentReplacements = talentReplacements
  const taughtData = read(TAUGHT_ABILITY_DATA)
  const taughtAbilities = taughtData && readCppArray(taughtData, 'TaughtAbilities')
  if (taughtAbilities) out.taughtAbilities = taughtAbilities as unknown as TaughtAbility[]
  const offerData = read(TRAINER_OFFER_DATA)
  const trainerOffers = offerData && readCppArray(offerData, 'Offers')
  if (trainerOffers) out.trainerOffers = trainerOffers
  return out
}

/** Spell ID columns in the resource tables; `firstSpellId`..`lastSpellId` spans are added apart. */
const RESOURCE_SPELL_FIELDS = ['spellId', 'resourceSpellId', 'thresholdSpellId', 'requiredAuraSpellId', 'forbiddenAuraSpellId', 'amountSpellId', 'preserveCostAuraSpellId']

/**
 * Every spell the tables name, to start spells.json's closure from: class spells and trainer
 * offers up to `maxLevel`,
 * every rank in the progression (ranks above it too: a simulator picks the rank by level), the
 * resource tables' spells, each ID of a first-to-last span included, and the talent replacements'
 * and taught abilities' spells.
 */
export function classTableSpells(tables: ClassTables, maxLevel: number): number[] {
  const out = new Set<number>()
  const add = (v: Value | undefined) => {
    if (typeof v === 'number' && v > 0) out.add(v)
  }
  for (const r of [...(tables.classSpells ?? []), ...(tables.trainerOffers ?? [])]) if (Number(r.requiredLevel) <= maxLevel) add(r.spellId)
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
  // Talent swaps and taught spells, every rank: a simulator picks the rank by level.
  for (const r of tables.talentReplacements ?? []) {
    add(r.parentSpellId)
    add(r.originalSpellId)
    for (const k of r.ranks) add(k.spellId)
  }
  for (const r of tables.taughtAbilities ?? []) {
    add(r.parentSpellId)
    add(r.spellId)
  }
  return [...out]
}
