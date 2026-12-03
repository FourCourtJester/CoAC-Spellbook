/**
 * CoAC's talents that change stats, from the client's talent catalog, as the server reads it
 * (src/server/coa/AscensionCoATalentData.cpp): CharacterAdvancement.dbc lists each class's
 * entries, with the spell of each rank; CharacterAdvancementClassTypes.dbc and
 * CharacterAdvancementTabTypes.dbc say whose class and which tree. A talent is kept when a rank's
 * spell has an effect the planner can turn into stats (Spell.dbc aura types, SpellAuraDefines.h).
 */
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import type { Resistance, StatKey, TalentEffect, TalentInfo, TalentRank, TalentTarget, Wield } from '../../src/data/schema.ts'
import type { ClientData } from './clientData.ts'
import { DbcFile } from './dbc.ts'

const ADVANCEMENT = { id: 0, spells: 5, rankCount: 5, aeCost: 14, teCost: 15, level: 26, group: 29, classType: 32, tab: 33 } as const
/** The shared class tree; every other tab is a spec's. */
const CLASS_TAB = 87
const CHR_CLASSES_TOKEN = 55
/** ChrSpecs.dbc: the spec's identity entry is its defining passive, granted with the spec. */
const CHR_SPECS = { id: 0, classToken: 1, tabToken: 2, identityEntry: 28 } as const

const SPELL_EFFECT_APPLY_AURA = 6
const SPELL_EFFECT_LEARN_SPELL = 36

const STATS = ['strength', 'agility', 'stamina', 'intellect', 'spirit'] as const
const SCHOOLS: [number, Resistance][] = [
  [2, 'holy'],
  [4, 'fire'],
  [8, 'nature'],
  [16, 'frost'],
  [32, 'shadow'],
  [64, 'arcane'],
]
const MAGIC = 126
/** CombatRating bits (SharedDefines.h) and the item stat each is. */
const RATING_BITS: [number[], StatKey][] = [
  [[5, 6, 7], 'hitRating'],
  [[8, 9, 10], 'critRating'],
  [[17, 18, 19], 'hasteRating'],
  [[1], 'defenseRating'],
  [[2], 'dodgeRating'],
  [[3], 'parryRating'],
  [[4], 'blockRating'],
  [[5], 'hitMeleeRating'],
  [[6], 'hitRangedRating'],
  [[7], 'hitSpellRating'],
  [[8], 'critMeleeRating'],
  [[9], 'critRangedRating'],
  [[10], 'critSpellRating'],
  [[14], 'resilienceRating'],
  [[17], 'hasteMeleeRating'],
  [[18], 'hasteRangedRating'],
  [[19], 'hasteSpellRating'],
  [[23], 'expertiseRating'],
  [[24], 'armorPenetrationRating'],
]
/** POWER_HEALTH and POWER_MANA, as aura 328's MiscValue. */
const POWER_HEALTH = -2
const POWER_MANA = 0
/**
 * Spells a server script counts its own way (src/server/coa): the Cultist's max health and mana
 * from Intellect and the Runemaster's Wizardry swap Intellect for 25% + a quarter of the amount
 * (health) and for the mana Intellect gives (mana); Body Builder only counts while Strength is below
 * Agility. The Starcaller's and Xoroth's are scripted in ways the planner doesn't follow.
 */
const CULTIST_POWER = new Set([560080, 561335])
const WIZARDRY = 705632
const BODY_BUILDER = 706481
const SCRIPTED = new Set([560634, 92104])

interface Requirements {
  /** A passive spell is always on; any other is a buff the player casts. */
  passive?: boolean
  stances: number
  itemClass: number
  itemSubClassMask: number
}

/** The ratings a MOD_RATING mask covers, as item stats: a whole group (hit) when it has every form. */
function ratingStats(mask: number): StatKey[] {
  const has = (bit: number) => (mask & (1 << bit)) !== 0
  const out: StatKey[] = []
  const covered = new Set<number>()
  for (const [bits, stat] of RATING_BITS) {
    if (bits.every(has) && !bits.every((b) => covered.has(b))) {
      out.push(stat)
      for (const b of bits) covered.add(b)
    }
  }
  return out
}

/** Item class 2: weapons. */
const ITEM_CLASS_WEAPON = 2

/**
 * What one spell effect does to stats, if anything the planner knows. A crit, hit or expertise
 * bonus needing a kind of weapon keeps the weapons, for the planner to count when one fits; one
 * needing other gear (a shield), or one school of magic, is listed but not counted; so is anything
 * in a form.
 */
export function effectToStats(aura: number, misc: number, value: number, req: Requirements, miscB = 0, spell = 0): TalentEffect[] {
  const fx = (target: TalentTarget, v = value, percent?: boolean): TalentEffect => ({
    target,
    value: v,
    ...(percent && { percent }),
  })
  /** `value` percent of a stat, as points of `target`. */
  const from = (target: TalentTarget, stat: number): TalentEffect[] =>
    STATS[stat] ? [{ target, value, from: STATS[stat] }] : []
  const allMagic = (mask: number) => mask === 0 || (mask & MAGIC) === MAGIC
  const needsItem = req.itemClass >= 0 && req.itemSubClassMask !== -1 && req.itemSubClassMask !== 0
  // A weapon the planner can check for: counted when one fits. Anything else (a shield) isn't.
  const weapons = needsItem && req.itemClass === ITEM_CLASS_WEAPON ? req.itemSubClassMask >>> 0 : undefined
  const weapon = needsItem && weapons === undefined
  let out: TalentEffect[]
  let notCounted: TalentEffect['notCounted']
  switch (aura) {
    case 29: // MOD_STAT
      out = misc < 0 ? [fx('allStats')] : STATS[misc] ? [fx(STATS[misc]!)] : []
      break
    case 80: // MOD_PERCENT_STAT: of the base stat and gear's
    case 137: // MOD_TOTAL_STAT_PERCENTAGE
      out = misc < 0 ? [fx('allStats', value, true)] : STATS[misc] ? [fx(STATS[misc]!, value, true)] : []
      if (aura === 80) out = out.map((e) => ({ ...e, base: true }))
      break
    case 327: // ASCENSION_MOD_STAT_FROM_STAT: MiscValue gets a share of MiscValueB
      out = STATS[misc] && misc !== miscB ? from(STATS[misc]!, miscB) : []
      break
    case 220: // MOD_RATING_FROM_STAT
      out = ratingStats(misc).flatMap((stat) => from(stat, miscB))
      break
    case 282: // MOD_BASE_HEALTH_PCT
      out = [{ ...fx('health', value, true), base: true }]
      break
    case 328: // ASCENSION_MOD_MAX_MANA_FROM_STAT: health or mana from a stat
      if (misc === POWER_HEALTH) {
        out = from('health', miscB)
        if (CULTIST_POWER.has(spell) && miscB === 3) out = [{ target: 'health', value: 25 + value / 4, from: 'intellect' }]
      } else if (misc === POWER_MANA) {
        out = from('mana', miscB)
        if ((CULTIST_POWER.has(spell) || spell === WIZARDRY) && miscB === 3) out = [{ target: 'mana', value, from: 'intellectMana' }]
      } else out = []
      break
    case 34: // MOD_INCREASE_HEALTH
      out = [fx('health')]
      break
    case 133: // MOD_INCREASE_HEALTH_PERCENT
      out = [fx('health', value, true)]
      break
    case 35: // MOD_INCREASE_ENERGY (mana is power 0)
      out = misc === 0 ? [fx('mana')] : []
      break
    case 132: // MOD_INCREASE_ENERGY_PERCENT
      out = misc === 0 ? [fx('mana', value, true)] : []
      break
    case 22: // MOD_RESISTANCE: armor is the physical school
      out = [
        ...(misc & 1 ? [fx('armor')] : []),
        ...SCHOOLS.filter(([bit]) => misc & bit).map(([, r]) => fx(`${r}Resistance`)),
      ]
      break
    case 101: // MOD_RESISTANCE_PCT
    case 142: // MOD_BASE_RESISTANCE_PCT: of gear's armor
      out = misc & 1 ? [{ ...fx('armor', value, true), ...(aura === 142 && { base: true as const }) }] : []
      break
    case 182: // MOD_RESISTANCE_OF_STAT_PERCENT
      out = misc & 1 ? from('armor', miscB) : []
      break
    case 99: // MOD_ATTACK_POWER
    case 344: // ASCENSION_MOD_ATTACK_POWER_FLAT
      out = [fx('attackPower')]
      break
    case 124: // MOD_RANGED_ATTACK_POWER
      out = [fx('rangedAttackPower')]
      break
    case 166: // MOD_ATTACK_POWER_PCT
      out = [fx('attackPower', value, true)]
      break
    case 268: // MOD_ATTACK_POWER_OF_STAT_PERCENT
      out = from('attackPower', misc)
      if (spell === BODY_BUILDER) out = out.map((e) => ({ ...e, special: 'bodyBuilder' }))
      break
    case 212: // MOD_RANGED_ATTACK_POWER_OF_STAT_PERCENT
      out = from('rangedAttackPower', misc)
      break
    case 174: // MOD_SPELL_DAMAGE_OF_STAT_PERCENT: MiscValue the schools, MiscValueB the stat
      out = misc & MAGIC ? from('spellPower', miscB) : []
      if (out.length && !allMagic(misc)) notCounted = 'school'
      break
    case 175: // MOD_SPELL_HEALING_OF_STAT_PERCENT
      out = from('spellPower', misc >= 0 && misc < 5 ? misc : miscB)
      notCounted = 'healing'
      break
    case 13: // MOD_DAMAGE_DONE: spell power when it covers every school of magic
      if ((misc & MAGIC) === 0) out = []
      else {
        out = [fx('spellPower')]
        if (!allMagic(misc)) notCounted = 'school'
      }
      break
    case 345: // ASCENSION_MOD_SPELL_POWER_FLAT
      out = [fx('spellPower')]
      break
    case 85: // MOD_POWER_REGEN (mana per 5 sec)
      out = misc === 0 ? [fx('manaRegen')] : []
      break
    case 219: // MOD_MANA_REGEN_FROM_STAT: per 5 sec
      out = from('manaRegen', misc)
      break
    case 110: // MOD_POWER_REGEN_PERCENT: Spirit's regeneration
      out = misc === 0 ? [fx('manaRegen', value, true)] : []
      break
    case 134: // MOD_MANA_REGEN_INTERRUPT: Spirit's regeneration while casting
      out = [fx('manaRegenCasting')]
      break
    case 150: // MOD_SHIELD_BLOCKVALUE_PCT
      out = [fx('blockValue', value, true)]
      break
    case 123: // MOD_TARGET_RESISTANCE: spell penetration lowers the target's resistance
      out = misc & MAGIC && value < 0 ? [fx('spellPenetration', -value)] : []
      break
    case 158: // MOD_SHIELD_BLOCKVALUE
      out = [fx('blockValue')]
      break
    case 52: // MOD_WEAPON_CRIT_PERCENT
      out = [fx('critMelee')]
      if (weapon) notCounted = 'weapon'
      break
    case 290: // MOD_CRIT_PCT
      out = [fx('critMelee'), fx('critSpell')]
      break
    case 350: // ASCENSION_MOD_CRIT_CHANCE, by school
      out = [...(misc & 1 ? [fx('critMelee')] : []), ...(misc & MAGIC ? [fx('critSpell')] : [])]
      if (misc & MAGIC && !allMagic(misc)) notCounted = 'school'
      break
    case 57: // MOD_SPELL_CRIT_CHANCE
      out = [fx('critSpell')]
      break
    case 71: // MOD_SPELL_CRIT_CHANCE_SCHOOL
      out = [fx('critSpell')]
      if (!allMagic(misc)) notCounted = 'school'
      break
    case 54: // MOD_HIT_CHANCE
      out = [fx('hitMelee')]
      if (weapon) notCounted = 'weapon'
      break
    case 55: // MOD_SPELL_HIT_CHANCE
      out = [fx('hitSpell')]
      if (!allMagic(misc)) notCounted = 'school'
      break
    case 333: // ASCENSION_MOD_HIT_CHANCE_ALL_PCT
      out = [fx('hitMelee'), fx('hitSpell')]
      break
    case 138: // MOD_MELEE_HASTE
    case 192: // MOD_MELEE_RANGED_HASTE
      out = [fx('hasteMelee')]
      break
    case 65: // MOD_CASTING_SPEED_NOT_STACK
    case 216: // HASTE_SPELLS
      out = [fx('hasteSpell')]
      break
    case 47: // MOD_PARRY_PERCENT
      out = [fx('parry')]
      break
    case 49: // MOD_DODGE_PERCENT
      out = [fx('dodge')]
      break
    case 51: // MOD_BLOCK_PERCENT
      out = [fx('block')]
      break
    case 240: // MOD_EXPERTISE
      out = [fx('expertise')]
      if (weapon) notCounted = 'weapon'
      break
    case 30: // MOD_SKILL: 95 is Defense
      out = misc === 95 ? [fx('defense')] : []
      break
    case 189: // MOD_RATING
      out = ratingStats(misc).map((stat) => fx(stat))
      break
    default:
      out = []
  }
  // A zero is scaled by something the data doesn't say: leave it out.
  out = out.filter((e) => e.value !== 0)
  if (out.length && SCRIPTED.has(spell)) notCounted = 'unmodelled'
  if (out.length && req.stances) notCounted = 'form'
  if (out.length && req.passive === false) notCounted = 'active'
  if (weapons !== undefined && [52, 54, 240].includes(aura)) out = out.map((e) => ({ ...e, weapons }))
  return notCounted ? out.map((e) => ({ ...e, notCounted })) : out
}

/** The stat effects of a spell (a talent's rank, a racial), and of any spell it teaches. */
export function rankEffects(client: ClientData, spell: number, depth = 0): TalentEffect[] {
  const req = client.spellRequirements(spell)
  if (!req) return []
  return client.spellEffects(spell).flatMap((e) => {
    if (e.effect === SPELL_EFFECT_APPLY_AURA || e.aura) return effectToStats(e.aura, e.misc, e.value, req, e.miscB, spell)
    if (e.effect === SPELL_EFFECT_LEARN_SPELL && e.triggerSpell && depth < 2) return rankEffects(client, e.triggerSpell, depth + 1)
    return []
  })
}

/**
 * Each class's talents that change stats, at or below `level`: the class tree and every spec's,
 * by class ID. Empty when the catalog isn't in `dbcDir`.
 */
/** Spell effects: SPELL_EFFECT_DUAL_WIELD and SPELL_EFFECT_TITAN_GRIP. */
const EFFECT_DUAL_WIELD = 40
const EFFECT_TITAN_GRIP = 155
/** Titan grips that also allow polearms (the server's Burning Commander and Valkyr's Grip). */
const COMMANDER_SPELLS = new Set([92089, 707072])
/**
 * The Guardian's spells pairing a two-hander with a shield (`Player::CanUseTwoHandWithShield`):
 * polearms with Polearm Training, two-handed maces with Shieldlord's Strength.
 */
const SHIELD_SPELLS: Record<number, number> = { 802299: 1 << 6, 803832: 1 << 6, 807892: 1 << 6, 803738: 1 << 5 }

/** What a talent's spells let the character wield, if anything. */
export function wieldOf(client: ClientData, spells: number[]): Wield | undefined {
  const wield: Wield = {}
  for (const spell of spells) {
    const effects = client.spellEffects(spell).map((e) => e.effect)
    if (effects.includes(EFFECT_TITAN_GRIP)) wield.titanGrip = true
    if (effects.includes(EFFECT_TITAN_GRIP) && COMMANDER_SPELLS.has(spell)) wield.polearms = true
    if (effects.includes(EFFECT_DUAL_WIELD)) wield.dualWield = true
    if (SHIELD_SPELLS[spell]) wield.shield = (wield.shield ?? 0) | SHIELD_SPELLS[spell]!
  }
  return Object.keys(wield).length ? wield : undefined
}

export function readTalents(dbcDir: string, client: ClientData, level: number): Map<number, TalentInfo[]> {
  const out = new Map<number, TalentInfo[]>()
  const file = (name: string) => join(dbcDir, `${name}.dbc`)
  const names = ['CharacterAdvancement', 'CharacterAdvancementClassTypes', 'CharacterAdvancementTabTypes', 'ChrClasses', 'ChrSpecs']
  if (!names.every((n) => existsSync(file(n)))) return out

  const classTypes = new Map<number, { classId: number; custom: boolean }>()
  const ct = DbcFile.read(file('CharacterAdvancementClassTypes'))
  for (let r = 0; r < ct.records; r++) classTypes.set(ct.uint(r, 0), { classId: ct.uint(r, 2), custom: ct.uint(r, 4) !== 0 })
  const tabTokens = new Map<number, string>()
  const tt = DbcFile.read(file('CharacterAdvancementTabTypes'))
  for (let r = 0; r < tt.records; r++) tabTokens.set(tt.uint(r, 0), tt.string(r, 1).toUpperCase())
  const classTokens = new Map<number, string>()
  const cc = DbcFile.read(file('ChrClasses'))
  for (let r = 0; r < cc.records; r++) classTokens.set(cc.uint(r, 0), cc.string(r, CHR_CLASSES_TOKEN))
  const specByClassAndTab = new Map<string, number>()
  const identityEntries = new Set<number>()
  const cs = DbcFile.read(file('ChrSpecs'))
  for (let r = 0; r < cs.records; r++) {
    specByClassAndTab.set(`${cs.string(r, CHR_SPECS.classToken)}|${cs.string(r, CHR_SPECS.tabToken)}`, cs.uint(r, CHR_SPECS.id))
    if (cs.fields > CHR_SPECS.identityEntry && cs.uint(r, CHR_SPECS.identityEntry)) identityEntries.add(cs.uint(r, CHR_SPECS.identityEntry))
  }

  // Entries with no cost: the spec's identity passive is granted; one in a group is a free choice
  // (a support's track: one option per tier, made by the player); any other is granted.
  const candidates: { classId: number; talent: TalentInfo; keep: boolean }[] = []

  const adv = DbcFile.read(file('CharacterAdvancement'))
  for (let r = 0; r < adv.records; r++) {
    const type = classTypes.get(adv.uint(r, ADVANCEMENT.classType))
    if (!type?.custom || type.classId < 12 || type.classId > 32) continue
    if (adv.uint(r, ADVANCEMENT.level) > level) continue
    const tab = adv.uint(r, ADVANCEMENT.tab)
    let spec: number | undefined
    if (tab !== CLASS_TAB) {
      spec = specByClassAndTab.get(`${classTokens.get(type.classId)}|${tabTokens.get(tab)}`)
      if (spec === undefined) continue
    }
    const spells: number[] = []
    for (let i = 0; i < ADVANCEMENT.rankCount; i++) {
      const spell = adv.uint(r, ADVANCEMENT.spells + i)
      if (spell && client.hasSpell(spell)) spells.push(spell)
    }
    if (!spells.length) continue
    const ranks: TalentRank[] = spells.map((spell) => ({ spell, text: client.spellText(spell), effects: rankEffects(client, spell) }))
    const id = adv.uint(r, ADVANCEMENT.id)
    const free = !adv.uint(r, ADVANCEMENT.aeCost) && !adv.uint(r, ADVANCEMENT.teCost)
    const group = adv.uint(r, ADVANCEMENT.group)
    const choice = free && group > 0 && !identityEntries.has(id)
    const icon = client.spellIcon(spells[0]!)
    const wield = wieldOf(client, spells)
    const talent: TalentInfo = {
      id,
      name: client.spellName(spells[0]!) ?? `Talent ${id}`,
      ...(icon && { icon }),
      ...(spec !== undefined && { spec }),
      ...(free && !choice && { automatic: true }),
      ...(choice && { choiceGroup: group, level: adv.uint(r, ADVANCEMENT.level) }),
      ...(wield && { wield }),
      ranks,
    }
    candidates.push({ classId: type.classId, talent, keep: !!wield || ranks.some((rank) => rank.effects.length) })
  }

  // Keep only talents that change stats or what the character can wield, choices included: a
  // track's tier lists just its options that do.
  for (const { classId, talent, keep } of candidates) {
    if (!keep) continue
    let list = out.get(classId)
    if (!list) out.set(classId, (list = []))
    list.push(talent)
  }
  for (const list of out.values()) list.sort((a, b) => (a.spec ?? 0) - (b.spec ?? 0) || a.name.localeCompare(b.name))
  return out
}
