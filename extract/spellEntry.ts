/**
 * A Spell.dbc row as the server's SpellEntry (src/server/shared/DataStores/DBCStructure.h) names
 * its fields, for simulators. Names are SpellEntry's with the first letter lowered; the three
 * per-effect fields are arrays of 3; 96-bit masks are arrays of three 32-bit numbers, and
 * EffectSpellClassMask one such array per effect (fields 122-130, three in a row for each effect,
 * as the server reads them). Strings are English. Fields at zero, and empty strings, are left out.
 */
import type { SpellEntry } from '../schema/spellSchema.ts'
import type { DbcFile } from './dbc.ts'

type Kind = 'u' | 'i' | 'f' | 's'

/** Each field: its name, first column, how many columns (arrays), and its type. */
const FIELDS: [name: string, at: number, count: number, kind: Kind][] = []
let column = 0
function field(name: string, kind: Kind = 'u', count = 1) {
  FIELDS.push([name, column, count, kind])
  column += kind === 's' ? 17 : count // 16 locales and a flags column
}
const skip = (count: number) => (column += count)

field('id')
field('category')
field('dispel')
field('mechanic')
field('attributes')
for (let i = 1; i <= 7; i++) field(`attributesEx${i === 1 ? '' : i}`)
field('stances')
skip(1) // unk_320_2
field('stancesNot')
skip(1) // unk_320_3
field('targets')
field('targetCreatureType')
field('requiresSpellFocus')
field('facingCasterFlags')
field('casterAuraState')
field('targetAuraState')
field('casterAuraStateNot')
field('targetAuraStateNot')
field('casterAuraSpell')
field('targetAuraSpell')
field('excludeCasterAuraSpell')
field('excludeTargetAuraSpell')
field('castingTimeIndex')
field('recoveryTime')
field('categoryRecoveryTime')
field('interruptFlags')
field('auraInterruptFlags')
field('channelInterruptFlags')
field('procFlags')
field('procChance')
field('procCharges')
field('maxLevel')
field('baseLevel')
field('spellLevel')
field('durationIndex')
field('powerType')
field('manaCost')
field('manaCostPerlevel')
field('manaPerSecond')
field('manaPerSecondPerLevel')
field('rangeIndex')
field('speed', 'f')
field('modalNextSpell')
field('stackAmount')
field('totem', 'u', 2)
field('reagent', 'i', 8)
field('reagentCount', 'u', 8)
field('equippedItemClass', 'i')
field('equippedItemSubClassMask', 'i')
field('equippedItemInventoryTypeMask', 'i')
field('effect', 'u', 3)
field('effectDieSides', 'i', 3)
field('effectRealPointsPerLevel', 'f', 3)
field('effectBasePoints', 'i', 3)
field('effectMechanic', 'u', 3)
field('effectImplicitTargetA', 'u', 3)
field('effectImplicitTargetB', 'u', 3)
field('effectRadiusIndex', 'u', 3)
field('effectApplyAuraName', 'u', 3)
field('effectAmplitude', 'u', 3)
field('effectValueMultiplier', 'f', 3)
field('effectChainTarget', 'u', 3)
field('effectItemType', 'u', 3)
field('effectMiscValue', 'i', 3)
field('effectMiscValueB', 'i', 3)
field('effectTriggerSpell', 'u', 3)
field('effectPointsPerComboPoint', 'f', 3)
const EFFECT_SPELL_CLASS_MASK = column
skip(9)
field('spellVisual', 'u', 2)
field('spellIconID')
field('activeIconID')
field('spellPriority')
field('spellName', 's')
field('rank', 's')
field('description', 's')
field('toolTip', 's')
field('manaCostPercentage')
field('startRecoveryCategory')
field('startRecoveryTime')
field('maxTargetLevel')
field('spellFamilyName')
field('spellFamilyFlags', 'u', 3)
field('maxAffectedTargets')
field('dmgClass')
field('preventionType')
field('stanceBarOrder')
field('effectDamageMultiplier', 'f', 3)
field('minFactionId')
field('minReputation')
field('requiredAuraVision')
field('totemCategory', 'u', 2)
field('areaGroupId', 'i')
field('schoolMask')
field('runeCostID')
field('spellMissileID')
field('powerDisplayId')
field('effectBonusMultiplier', 'f', 3)
field('spellDescriptionVariableID')
field('spellDifficultyId')

/** Spell.dbc's field count in 3.3.5. */
export const SPELL_FIELD_COUNT = column

/** The columns holding floats; the rest hold integers, or text. */
export const SPELL_FLOAT_FIELDS: ReadonlySet<number> = new Set(
  FIELDS.filter(([, , , kind]) => kind === 'f').flatMap(([, at, count]) => Array.from({ length: count }, (_, i) => at + i)),
)

/** The shortest decimal that reads back as the same 32-bit float (0.1333 rather than 0.13330000638961792). */
export function float32(v: number): number {
  for (let digits = 1; digits < 9; digits++) {
    const short = Number(v.toPrecision(digits))
    if (Math.fround(short) === Math.fround(v)) return short
  }
  return Number(v.toPrecision(9))
}

/** The row's fields, by SpellEntry name; zeros and empty strings left out. */
export function readSpellEntry(dbc: DbcFile, row: number): SpellEntry {
  if (dbc.fields !== SPELL_FIELD_COUNT) throw new Error(`Spell.dbc has ${dbc.fields} fields, not ${SPELL_FIELD_COUNT}`)
  const read = (at: number, kind: Kind): number | string =>
    kind === 's' ? dbc.string(row, at) : kind === 'f' ? float32(dbc.float(row, at)) : kind === 'i' ? dbc.int(row, at) : dbc.uint(row, at)
  const out: Record<string, unknown> = {}
  for (const [name, at, count, kind] of FIELDS) {
    if (count === 1) {
      const v = read(at, kind)
      if (v) out[name] = v
      continue
    }
    const values = Array.from({ length: count }, (_, i) => read(at + i, kind) as number)
    if (values.some((v) => v !== 0)) out[name] = values
  }
  const masks = [0, 1, 2].map((e) => [0, 1, 2].map((part) => dbc.uint(row, EFFECT_SPELL_CLASS_MASK + e * 3 + part)))
  if (masks.some((m) => m.some((v) => v !== 0))) out.effectSpellClassMask = masks
  return out as unknown as SpellEntry
}

/**
 * The spells a spell leads to by its own fields: each effect's trigger spell (trigger spell
 * effects and auras, learn spell, remove aura and the like all name the spell there), and the
 * auras it needs or excludes on the caster and target.
 */
export function spellEntryLinks(entry: SpellEntry): number[] {
  return [
    ...(entry.effectTriggerSpell ?? []),
    entry.casterAuraSpell,
    entry.targetAuraSpell,
    entry.excludeCasterAuraSpell,
    entry.excludeTargetAuraSpell,
  ].filter((id): id is number => !!id)
}
