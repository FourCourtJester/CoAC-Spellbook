/**
 * CoAC's talent trees, from the client's talent catalog, as the server reads it
 * (src/server/coa/AscensionCoATalentData.cpp): CharacterAdvancement.dbc lists each class's
 * entries, with the spell of each rank, its cost, its place in the tree and what unlocks it;
 * CharacterAdvancementClassTypes.dbc and CharacterAdvancementTabTypes.dbc say whose class and which
 * tree; CharacterAdvancementEssence.dbc the points a character has to spend. Each rank keeps the
 * effects the planner can turn into stats (Spell.dbc aura types, SpellAuraDefines.h).
 */
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import type { Resistance, StatKey, TalentEffect, TalentInfo, TalentRank, TalentTarget, Wield } from '../schema/schema.ts'
import { ARMOR_SPELLS, WEAPON_SPELLS } from './characters.ts'
import type { ClientData } from './clientData.ts'
import { DbcFile } from './dbc.ts'

const ADVANCEMENT = {
  id: 0,
  // Up to three entries it needs first.
  required: 2,
  requiredCount: 3,
  spells: 5,
  rankCount: 5,
  aeCost: 14,
  teCost: 15,
  level: 26,
  group: 29,
  classType: 32,
  tab: 33,
  // Points spent in the tree before the entry unlocks.
  tabAeInvestment: 38,
  tabTeInvestment: 39,
  // Its place in the tree: two floats, column then row, that start two bytes into field 99 (the
  // fields around them aren't all 4 bytes wide).
  layoutByte: 99 * 4 + 2,
  // The entries above it that the game's tree draws a line from (its ConnectedNodes): uints from
  // three bytes into field 103, until the first 0.
  connectedByte: 103 * 4 + 3,
  connectedMax: 8,
} as const
/** The shared class tree; every other tab is a spec's. */
const CLASS_TAB = 87
const CHR_CLASSES_TOKEN = 55
/**
 * ChrSpecs.dbc: the spec's identity entry is its defining passive, granted with the spec; its
 * signature spell is a class tree talent's, learned with the spec.
 */
const CHR_SPECS = { id: 0, classToken: 1, tabToken: 2, signatureSpell: 24, identityEntry: 28 } as const
/** Identity passives whose level and requirements the server keeps as the client has them. */
const IDENTITY_KEEPING_GATES = new Set([4037, 4041])
/**
 * CharacterAdvancementEssence.dbc: the points each class has to spend at a level, cumulative, one
 * row per level; only rows with every match flag at 0 count.
 */
const ESSENCE = { level: 1, key: 2, flags: 3, flagCount: 4, classPoints: 7, specPoints: 8 } as const

const SPELL_EFFECT_LEARN_SPELL = 36
const SPELL_EFFECT_APPLY_AURA = 6
/** The Venomancer's Beetle Form: a shapeshift past the 32 forms a stance mask holds, so known by its aura. */
const BEETLE_FORM = 803183
/**
 * Spell effects that apply their aura (SPELL_EFFECT_APPLY_AURA, PERSISTENT_AREA_AURA, the area
 * auras on party, raid, pet, friends, enemies and owner). An aura on any other effect does nothing
 * by itself: a dummy (3) a server script reads its own way (Entropic Retaliation's block), or
 * Ascension's APPLY_AURA_TO_SUMMONS (190), which only reaches the caster's summons (SpellAuras.cpp,
 * Eye of N'zoth's crit for the tentacles).
 */
const AURA_EFFECTS = new Set([6, 27, 35, 65, 119, 128, 129, 143])
/** SPELL_AURA_PROC_TRIGGER_SPELL: the aura casts its trigger spell when it procs. */
const AURA_PROC_TRIGGER_SPELL = 42
/** SPELL_AURA_PROC_TRIGGER_SPELL_WITH_VALUE: the same, with its own value. */
const AURA_PROC_TRIGGER_SPELL_WITH_VALUE = 231
/**
 * Who a proc's buff lands on that includes the character: itself, or the allies around it
 * (TARGET_UNIT_CASTER, the caster's party or raid, allies around it).
 */
const SELF_TARGETS = new Set([1, 20, 30, 31, 56])
/** Implicit targets that are enemies (Targets in SharedDefines.h): the target, an area or cone of them. */
const ENEMY_TARGETS = new Set([6, 15, 16, 24, 53, 104])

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
/**
 * The Primalist's Focus: its spell raises Stamina and Intellect, and a server script
 * (AscensionPrimalistTalents.cpp, primalist_focus_stats) adds the Stamina percent on Strength too.
 */
const FOCUS = new Set([680936, 681477])
/** MOD_ARMOR_PENETRATION_PCT's MiscValueB for a percent of the rating (AscensionArmorPenetration::PercentOfRating). */
const ARMOR_PENETRATION_OF_RATING = 1
/**
 * Spells the server's contracts rewrite when it loads them (src/server/coa/*Contracts.cpp), by
 * effect: Aggramar's Rage's crit becomes Holy spell crit (AscensionTemplarContracts.cpp), Malice's
 * Fire spell power comes from Agility, not attack power (AscensionWitchHunterCompletion.cpp). An
 * effect of 0 removes it; an index the spell doesn't have is added (an aura, unless it says).
 */
const CONTRACTS: Record<number, Record<number, Contract>> = {
  // Spectre Strength raises armor penetration rating; Bolstered Form is 25% less damage taken and 25%
  // parry, not armor; Essence Binder raises maximum health too (AscensionReaperSpellContracts.cpp).
  804671: { 1: { miscB: ARMOR_PENETRATION_OF_RATING } },
  807886: { 1: { miscB: ARMOR_PENETRATION_OF_RATING } },
  680337: { 0: { aura: 87, misc: 127, value: -25 }, 2: { misc: 0, value: 25 } },
  800436: { 1: { aura: 133, value: 3 } },
  560650: { 0: { aura: 71, misc: 2 } },
  561346: { 0: { aura: 71, misc: 2 } },
  707535: { 0: { aura: 174, miscB: 1 } },
  // Struck by the Sun: 30% more Holy and Fire damage, not spell power (AscensionSunClericContracts.cpp).
  300723: { 2: { aura: 79, misc: 6 } },
  // Cobalt-Plated Armor's armor is the Undead minions' (AscensionNecromancerContracts.cpp).
  300945: { 0: { effect: 0 } },
  // Foul Invocation raises total Stamina; Fortified Body's health is 6%, not 10%.
  804371: { 1: { aura: 137 } },
  300515: { 1: { value: 6 } },
  // Bone Ward's 10% Stamina is an aura on the server, not a summons' effect.
  681529: { 2: { effect: 6 } },
  // Xorothian Strength raises Intellect too; Combusting Blade's Intellect is of the base stat and gear's
  // (AscensionXorothContracts.cpp).
  300382: { 1: { aura: 137, misc: 3, value: 5 } },
  570100: { 1: { aura: 137, misc: 3, value: 10 } },
  704999: { 0: { effect: 6, aura: 80, misc: 3, value: 5 } },
  // Huntress Training: 8% of Intellect (AscensionStarcallerContracts.cpp).
  92133: { 0: { value: 8 } },
  // Inventor's Tool Belt: you and your pet can't miss (AscensionTinkerContracts.cpp).
  560742: { 1: { aura: 54, value: 100 }, 2: { aura: 55, value: 100 } },
  // Dark Penance's attribute is Agility; Monster Hunting's haste is there once, not twice
  // (AscensionWitchHunterCompletion.cpp).
  805533: { 2: { misc: 1 } },
  807907: { 2: { misc: 1 } },
  300872: { 1: { effect: 0 } },
  // Magic Shell: in SCRIPTED_AMOUNTS (AscensionVenomancerContracts.cpp, AscensionVenomancer.cpp).
  705970: { 0: { effect: 0 }, 1: { effect: 0 }, 2: { effect: 0 } },
}
interface Contract {
  effect?: number
  aura?: number
  misc?: number
  miscB?: number
  value?: number
}
/**
 * Spells whose amounts a server script sets from the character's ratings (AscensionCultist.cpp):
 * Dreadful's crit rating is its dodge and parry ratings, Power of Yogg-Saron's attack power 2.5
 * times its spell crit rating. Their own data says 0.
 */
const SCRIPTED_AMOUNTS: Record<number, TalentEffect[]> = {
  680579: [{ target: 'critRating', value: 100, from: 'dodgeParryRating' }],
  806264: [{ target: 'attackPower', value: 250, from: 'critSpellRating' }],
  // Hellfire Resolve: Strength of half the block rating, through 573075 (AscensionXoroth.cpp).
  573035: [{ target: 'strength', value: 50, from: 'blockRating' }],
  // Dark Soul: Stamina equal to armor penetration rating without Spectre Strength's part, through
  // 707091 (AscensionReaperDarkSoul.cpp).
  706784: [{ target: 'stamina', value: 100, from: 'armorPenetrationRating' }],
  // Magic Shell (AscensionVenomancer.cpp): 15% to every attribute in Beetle Form, and hit rating of
  // 3% of all five attributes together.
  705970: [
    { target: 'allStats', value: 15, percent: true, notCounted: 'form', aura: BEETLE_FORM },
    ...(['strength', 'agility', 'stamina', 'intellect', 'spirit'] as const).map((from) => ({ target: 'hitRating' as const, value: 3, from })),
  ],
}

interface Requirements {
  /** A passive spell is always on; any other is a buff the player casts. */
  passive?: boolean
  stances: number
  /** Works out of a form too: the forms it names only add to where it works. */
  allowUnshifted?: boolean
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

/** Chances in percent: a cast buff giving 100% of one guarantees the next few attacks, it isn't a stat buff. */
const CHANCES = new Set<TalentTarget>(['critMelee', 'critSpell', 'hitMelee', 'hitSpell', 'dodge', 'parry', 'block'])

/** What a bonus for some schools of magic can be. */
const SPELL_TARGETS = new Set<TalentTarget>(['spellPower', 'critSpell', 'hitSpell'])

/** Item class 2: weapons. */
const ITEM_CLASS_WEAPON = 2

/**
 * What one spell effect does to stats, if anything the planner knows. A crit, hit or expertise
 * bonus needing a kind of weapon keeps the weapons, for the planner to count when one fits; any other
 * keeps them to count while such a weapon is held. One needing other gear (a shield), or one school
 * of magic, is listed but not counted; so is anything in a form.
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
  /** The schools of magic a spell bonus is for, when not all of them. */
  let schools: number | undefined
  const oneSchool = (mask: number) => {
    if (allMagic(mask)) return
    notCounted = 'school'
    if (mask & MAGIC) schools = mask & MAGIC
  }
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
    case 143: // MOD_RESISTANCE_EXCLUSIVE: the same, the highest of its kind counting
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
    case 285: // MOD_ATTACK_POWER_OF_ARMOR: a point of melee attack power for every `value` armor
      out = value > 0 ? [{ target: 'attackPower', value: 100 / value, from: 'armor' }] : []
      break
    case 212: // MOD_RANGED_ATTACK_POWER_OF_STAT_PERCENT
      out = from('rangedAttackPower', misc)
      break
    case 174: // MOD_SPELL_DAMAGE_OF_STAT_PERCENT: MiscValue the schools, MiscValueB the stat
      out = misc & MAGIC ? from('spellPower', miscB) : []
      if (out.length) oneSchool(misc)
      break
    case 237: // MOD_SPELL_DAMAGE_OF_ATTACK_POWER: MiscValue the schools
      out = misc & MAGIC ? [{ target: 'spellPower', value, from: 'attackPower' }] : []
      if (out.length) oneSchool(misc)
      break
    case 175: // MOD_SPELL_HEALING_OF_STAT_PERCENT
      out = from('spellPower', misc >= 0 && misc < 5 ? misc : miscB)
      notCounted = 'healing'
      break
    case 13: // MOD_DAMAGE_DONE: spell power when it covers every school of magic
      if ((misc & MAGIC) === 0) out = []
      else {
        out = [fx('spellPower')]
        oneSchool(misc)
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
    case 280: // MOD_ARMOR_PENETRATION_PCT: of the target's armor, or of the rating when MiscValueB says so
      out = miscB === ARMOR_PENETRATION_OF_RATING ? [fx('armorPenetrationRating', value, true)] : [fx('armorPenetration')]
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
      if (misc & MAGIC) oneSchool(misc)
      break
    case 57: // MOD_SPELL_CRIT_CHANCE
      out = [fx('critSpell')]
      break
    case 71: // MOD_SPELL_CRIT_CHANCE_SCHOOL
      out = [fx('critSpell')]
      oneSchool(misc)
      break
    case 54: // MOD_HIT_CHANCE
      out = [fx('hitMelee')]
      if (weapon) notCounted = 'weapon'
      break
    case 55: // MOD_SPELL_HIT_CHANCE: the server adds them all up, whatever their MiscValue
      out = [fx('hitSpell')]
      break
    case 333: // ASCENSION_MOD_HIT_CHANCE_ALL_PCT
      out = [fx('hitMelee'), fx('hitSpell')]
      break
    case 138: // MOD_MELEE_HASTE
    case 192: // MOD_MELEE_RANGED_HASTE
    // MOD_ATTACKSPEED (Vengeful Inspiration): the same speed, for the main hand's attacks only
    // (HandleModAttackSpeed), counted with melee haste.
    case 9:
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
  // A bonus for some schools of magic: the planner shows it on their own lines. What else the aura
  // gives (Ascension's crit by school, for physical attacks too) counts as usual.
  if (schools !== undefined) out = out.map((e) => (SPELL_TARGETS.has(e.target) ? { ...e, schools } : e))
  if (out.length && SCRIPTED.has(spell)) notCounted = 'unmodelled'
  if (out.length && req.stances && !req.allowUnshifted) notCounted = 'form'
  if (out.length && req.passive === false) notCounted = 'active'
  // Crit, hit and expertise count for the attacks made with a fitting weapon; anything else in full
  // while one is held anywhere (Player::HasItemFitToSpellRequirements).
  if (weapons !== undefined) out = out.map((e) => ([52, 54, 240].includes(aura) ? { ...e, weapons } : { ...e, held: weapons }))
  // A buff you cast is a conditional buff the player can switch on, health and armor included
  // (Protective Roar, Rock Barrier, Golem Form). Not a buff: a penalty (enemies' haste or hit in an
  // area, read as the caster's), or a guaranteed crit, parry or block for the next few attacks.
  if (req.passive === false) out = out.filter((e) => e.value > 0 && !(CHANCES.has(e.target) && e.value >= 100))
  if (!notCounted) return out
  // What says it's up in the game: the buff's aura, or the form.
  const up =
    notCounted === 'active' && spell ? { aura: spell } : notCounted === 'form' ? { forms: req.stances >>> 0 } : undefined
  return out.map((e) => (notCounted === 'school' && !SPELL_TARGETS.has(e.target) ? e : { ...e, notCounted, ...up }))
}

/**
 * What a debuff on enemies does for the character and its allies: a higher chance to hit or
 * critically strike them (the attacker auras). The planner counts it while the player says it's up.
 * Negative values (harder to hit) are the character's own defences, not a debuff.
 */
export function debuffToStats(aura: number, misc: number, value: number): TalentEffect[] {
  if (value <= 0) return []
  const spells = misc === 0 || (misc & MAGIC) !== 0
  const melee = misc === 0 || (misc & 1) !== 0
  let targets: TalentTarget[]
  switch (aura) {
    case 179: // MOD_ATTACKER_SPELL_CRIT_CHANCE
      targets = ['critSpell']
      break
    case 184: // MOD_ATTACKER_MELEE_HIT_CHANCE
      targets = ['hitMelee']
      break
    case 186: // MOD_ATTACKER_SPELL_HIT_CHANCE
      targets = ['hitSpell']
      break
    case 187: // MOD_ATTACKER_MELEE_CRIT_CHANCE
      targets = ['critMelee']
      break
    case 197: // MOD_ATTACKER_SPELL_AND_WEAPON_CRIT_CHANCE: by school, 0 for all
      targets = [...(melee ? (['critMelee'] as const) : []), ...(spells ? (['critSpell'] as const) : [])]
      break
    default:
      targets = []
  }
  return targets.map((target) => ({ target, value, debuff: true }))
}

/** A spell's effects, as the server has them once its contracts have rewritten them. */
function spellEffects(client: ClientData, spell: number) {
  const contract = CONTRACTS[spell]
  // At the character's level: some amounts grow with it (Incinerator's spell penetration).
  const effects = client.spellEffects(spell, client.playerLevel)
  if (!contract) return effects
  const added = Object.keys(contract)
    .map(Number)
    .filter((index) => !effects.some((e) => e.index === index))
    .map((index) => ({ index, effect: SPELL_EFFECT_APPLY_AURA, aura: 0, misc: 0, miscB: 0, value: 0, triggerSpell: 0, target: 1 }))
  return [...effects, ...added].map((e) => ({ ...e, ...contract[e.index] })).sort((a, b) => a.index - b.index)
}

/** Auras the server puts up with a spell's own, by spell: spell_linked_spell's rows of type 2. */
export type AuraLinks = ReadonlyMap<number, readonly number[]>
const NO_LINKS: AuraLinks = new Map()
const SPELL_LINK_AURA = 2

/**
 * The auras that come with another (spell_linked_spell, type 2: SPELL_LINK_AURA in SpellMgr.h).
 * King of the Mountain's attack power from Stamina is its linked aura's (570183 brings 570270).
 */
export function auraLinks(rows: readonly Record<string, unknown>[] = []): AuraLinks {
  const out = new Map<number, number[]>()
  for (const row of rows) {
    const [from, to, type] = [Number(row.spell_trigger), Number(row.spell_effect), Number(row.type)]
    if (type !== SPELL_LINK_AURA || !(from > 0) || !(to > 0)) continue
    let list = out.get(from)
    if (!list) out.set(from, (list = []))
    list.push(to)
  }
  return out
}

/**
 * The stat effects of a spell (a talent's rank, a racial), of any spell it teaches or the server
 * links to it, the debuffs it
 * puts on enemies, directly or through a proc (Earthmother's Precision: Seismic Crash lowers the
 * enemy's resistance to spell hits), and the buffs its procs give the character (Parry Dance).
 */
export function rankEffects(client: ClientData, spell: number, links: AuraLinks = NO_LINKS, depth = 0): TalentEffect[] {
  const req = client.spellRequirements(spell)
  if (!req) return []
  const effects = spellEffects(client, spell).flatMap((e) => {
    if (e.effect === SPELL_EFFECT_LEARN_SPELL && e.triggerSpell && depth < 2) return rankEffects(client, e.triggerSpell, links, depth + 1)
    if (!e.aura || !AURA_EFFECTS.has(e.effect)) return []
    if (ENEMY_TARGETS.has(e.target)) return debuffToStats(e.aura, e.misc, e.value)
    if ((e.aura === AURA_PROC_TRIGGER_SPELL || e.aura === AURA_PROC_TRIGGER_SPELL_WITH_VALUE) && e.triggerSpell && depth < 2)
      return procEffects(client, e.triggerSpell)
    return effectToStats(e.aura, e.misc, e.value, req, e.miscB, spell)
  })
  if (depth < 2) for (const linked of links.get(spell) ?? []) effects.push(...rankEffects(client, linked, links, depth + 1))
  const scripted = SCRIPTED_AMOUNTS[spell]
  if (scripted) effects.push(...scripted.map((e) => ({ ...e })))
  const stamina = FOCUS.has(spell) && effects.find((e) => e.target === 'stamina' && e.percent)
  if (stamina && !effects.some((e) => e.target === 'strength')) return [{ ...stamina, target: 'strength' }, ...effects]
  return effects
}

/**
 * What a proc's spell does: the debuffs it puts on enemies, and the buff it gives the character,
 * a conditional at its most stacks (Parry Dance: 3% parry, five times). Anything else (damage, a
 * buff on someone else) isn't counted.
 */
function procEffects(client: ClientData, spell: number): TalentEffect[] {
  const req = client.spellRequirements(spell)
  if (!req) return []
  const stacks = client.spellStacks(spell)
  return spellEffects(client, spell).flatMap((e): TalentEffect[] => {
    if (!e.aura || !AURA_EFFECTS.has(e.effect)) return []
    if (ENEMY_TARGETS.has(e.target)) return debuffToStats(e.aura, e.misc, e.value)
    if (!SELF_TARGETS.has(e.target) || e.aura === AURA_PROC_TRIGGER_SPELL) return []
    // Read as a buff the player casts, it leaves out what's no buff (a guaranteed crit).
    return effectToStats(e.aura, e.misc, e.value, { ...req, passive: false }, e.miscB, spell).map((fx) =>
      fx.notCounted === 'active'
        ? { ...fx, value: fx.value * stacks, notCounted: 'proc', ...(stacks > 1 && { stacks }) }
        : fx,
    )
  })
}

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

/**
 * What a talent's spells let the character wield, if anything. `taught` is the proficiency spells
 * each talent spell teaches (the server's `TalentProficiencies`).
 */
export function wieldOf(client: ClientData, spells: number[], taught: ReadonlyMap<number, number[]> = new Map()): Wield | undefined {
  const wield: Wield = {}
  const weapons = new Set<number>()
  const armor = new Set<number>()
  for (const spell of spells) {
    for (const p of taught.get(spell) ?? []) {
      if (WEAPON_SPELLS[p] !== undefined) weapons.add(WEAPON_SPELLS[p])
      if (ARMOR_SPELLS[p] !== undefined) armor.add(ARMOR_SPELLS[p])
    }
    const effects = client.spellEffects(spell).map((e) => e.effect)
    if (effects.includes(EFFECT_TITAN_GRIP)) wield.titanGrip = true
    if (effects.includes(EFFECT_TITAN_GRIP) && COMMANDER_SPELLS.has(spell)) wield.polearms = true
    if (effects.includes(EFFECT_DUAL_WIELD)) wield.dualWield = true
    if (SHIELD_SPELLS[spell]) wield.shield = (wield.shield ?? 0) | SHIELD_SPELLS[spell]!
  }
  if (weapons.size) wield.weapons = [...weapons].sort((a, b) => a - b)
  if (armor.size) wield.armor = [...armor].sort((a, b) => a - b)
  return Object.keys(wield).length ? wield : undefined
}

/**
 * Each class's talent trees at or below `level`: the class tree and every spec's, by class ID, in
 * the order they show. Empty when the catalog isn't in `dbcDir`.
 */
export function readTalents(
  dbcDir: string,
  client: ClientData,
  level: number,
  links: AuraLinks = NO_LINKS,
  taught: ReadonlyMap<number, number[]> = new Map(),
): Map<number, TalentInfo[]> {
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
  /** Each spec's identity entry and the spell of its signature talent, by spec. */
  const identityEntries = new Map<number, number>()
  const signatureSpells = new Map<number, number>()
  const cs = DbcFile.read(file('ChrSpecs'))
  for (let r = 0; r < cs.records; r++) {
    const specId = cs.uint(r, CHR_SPECS.id)
    specByClassAndTab.set(`${cs.string(r, CHR_SPECS.classToken)}|${cs.string(r, CHR_SPECS.tabToken)}`, specId)
    const identity = cs.fields > CHR_SPECS.identityEntry ? cs.uint(r, CHR_SPECS.identityEntry) : 0
    if (identity) identityEntries.set(identity, specId)
    const signature = cs.fields > CHR_SPECS.signatureSpell ? cs.uint(r, CHR_SPECS.signatureSpell) : 0
    if (signature) signatureSpells.set(specId, signature)
  }

  const candidates: {
    classId: number
    talent: TalentInfo
    place: number[]
    spells: number[]
    free: boolean
    requires: number[]
    connects: number[]
  }[] = []

  const adv = DbcFile.read(file('CharacterAdvancement'))
  for (let r = 0; r < adv.records; r++) {
    const type = classTypes.get(adv.uint(r, ADVANCEMENT.classType))
    if (!type?.custom || type.classId < 12 || type.classId > 32) continue
    const id = adv.uint(r, ADVANCEMENT.id)
    const tab = adv.uint(r, ADVANCEMENT.tab)
    let spec: number | undefined
    if (tab !== CLASS_TAB) {
      spec = specByClassAndTab.get(`${classTokens.get(type.classId)}|${tabTokens.get(tab)}`)
      if (spec === undefined) continue
    }
    // A spec's identity passive comes with the spec at level 10, needing nothing else first.
    const identity = identityEntries.get(id) === spec && spec !== undefined && !IDENTITY_KEEPING_GATES.has(id)
    const requiredLevel = identity ? 10 : adv.uint(r, ADVANCEMENT.level)
    if (requiredLevel > level) continue
    const spells: number[] = []
    for (let i = 0; i < ADVANCEMENT.rankCount; i++) {
      const spell = adv.uint(r, ADVANCEMENT.spells + i)
      if (spell && client.hasSpell(spell)) spells.push(spell)
    }
    if (!spells.length) continue
    const ranks: TalentRank[] = spells.map((spell) => ({ spell, text: client.spellText(spell), effects: rankEffects(client, spell, links) }))
    const classTree = spec === undefined
    const cost = adv.uint(r, classTree ? ADVANCEMENT.aeCost : ADVANCEMENT.teCost)
    const free = !adv.uint(r, ADVANCEMENT.aeCost) && !adv.uint(r, ADVANCEMENT.teCost)
    const group = adv.uint(r, ADVANCEMENT.group)
    // Entries with no cost: the spec's identity passive is granted; one in a group is a free choice
    // (a support's track: one option per tier, made by the player); any other is granted.
    const choice = free && group > 0 && !identityEntries.has(id)
    const unlock = adv.uint(r, classTree ? ADVANCEMENT.tabAeInvestment : ADVANCEMENT.tabTeInvestment)
    const requires: number[] = []
    if (!identity && !choice) {
      for (let i = 0; i < ADVANCEMENT.requiredCount; i++) {
        const required = adv.uint(r, ADVANCEMENT.required + i)
        if (required) requires.push(required)
      }
    }
    const [row, column] = treePosition(adv, r)
    const connects: number[] = []
    for (let i = 0; i < ADVANCEMENT.connectedMax; i++) {
      const other = adv.uintAt(r, ADVANCEMENT.connectedByte + i * 4)
      if (!other) break
      if (other !== id && !connects.includes(other)) connects.push(other)
    }
    const icon = client.spellIcon(spells[0]!)
    const wield = wieldOf(client, spells, taught)
    const ability = client.spellRequirements(spells[0]!)?.passive === false
    const talent: TalentInfo = {
      id,
      name: client.spellName(spells[0]!) ?? `Talent ${id}`,
      ...(icon && { icon }),
      ...(spec !== undefined && { spec }),
      ...(free && !choice && { automatic: true }),
      ...(choice && { choiceGroup: group, level: requiredLevel }),
      ...(!free && cost > 0 && { cost }),
      ...(!free && unlock > 0 && { unlock }),
      row,
      column,
      ...(wield && { wield }),
      ...(ability && { ability }),
      ranks,
    }
    // Where it sits in its tree: its row and column, then the points spent in the tree to unlock
    // it and its level.
    candidates.push({ classId: type.classId, talent, place: [row, column, unlock, requiredLevel], spells, free, requires, connects })
  }

  // What each entry needs first, as the server checks it: a granted spec talent doesn't wait for a
  // class tree talent the player buys. One needing an entry missing here (above the level, or
  // without its spells) can't be had: left out, and so is what needs it in turn.
  const byId = new Map(candidates.map((c) => [c.talent.id, c]))
  for (const c of candidates) {
    const requires = c.requires.filter((id) => {
      const required = byId.get(id)
      return !(c.free && c.talent.spec !== undefined && required && required.talent.spec === undefined && !required.free)
    })
    if (requires.length) c.talent.requires = requires
  }
  let kept = candidates
  for (;;) {
    const ids = new Set(kept.map((c) => c.talent.id))
    const next = kept.filter((c) => (c.talent.requires ?? []).every((id) => ids.has(id)))
    if (next.length === kept.length) break
    kept = next
  }

  // The lines drawn to each entry, from the entries above it in the same tree that are kept.
  const keptById = new Map(kept.map((c) => [c.talent.id, c]))
  for (const c of kept) {
    const connects = c.connects.filter((id) => {
      const other = keptById.get(id)
      return other && other.classId === c.classId && other.talent.spec === c.talent.spec
    })
    if (connects.length) c.talent.connects = connects
  }

  // Each spec's signature: the class's talent with its signature spell, learned with the spec.
  for (const [specId, spell] of signatureSpells) {
    const identityClass = kept.find((c) => c.talent.spec === specId)?.classId
    const signature = kept.find((c) => c.classId === identityClass && c.spells.includes(spell))
    if (signature) signature.talent.signature = [...(signature.talent.signature ?? []), specId].sort((a, b) => a - b)
  }

  // Each tree in the order it shows in the game, top to bottom.
  kept.sort(
    (a, b) =>
      (a.talent.spec ?? 0) - (b.talent.spec ?? 0) || comparePlaces(a.place, b.place) || a.talent.name.localeCompare(b.talent.name),
  )
  for (const { classId, talent } of kept) {
    let list = out.get(classId)
    if (!list) out.set(classId, (list = []))
    list.push(talent)
  }
  return out
}

/**
 * The points each class has to spend at `level`, by class ID: its class tree's and each spec
 * tree's, from the budget row at or below the level, as the server reads it. Empty when the file
 * isn't in `dbcDir`.
 */
export function readTalentPoints(dbcDir: string, level: number): Map<number, { class: number; spec: number }> {
  const out = new Map<number, { class: number; spec: number; level: number }>()
  const path = join(dbcDir, 'CharacterAdvancementEssence.dbc')
  if (!existsSync(path)) return out
  const dbc = DbcFile.read(path)
  for (let r = 0; r < dbc.records; r++) {
    const classId = dbc.uint(r, ESSENCE.key)
    const rowLevel = dbc.uint(r, ESSENCE.level)
    if (classId < 12 || classId > 32 || !rowLevel || rowLevel > level) continue
    let flagged = false
    for (let f = 0; f < ESSENCE.flagCount; f++) if (dbc.uint(r, ESSENCE.flags + f)) flagged = true
    if (flagged) continue
    const best = out.get(classId)
    if (best && best.level >= rowLevel) continue
    out.set(classId, { class: dbc.uint(r, ESSENCE.classPoints), spec: dbc.uint(r, ESSENCE.specPoints), level: rowLevel })
  }
  return new Map([...out].map(([id, p]) => [id, { class: p.class, spec: p.spec }]))
}

/** A CharacterAdvancement entry's row and column in its tree; 0, 0 when the file doesn't say. */
export function treePosition(adv: DbcFile, r: number): [row: number, column: number] {
  const column = adv.floatAt(r, ADVANCEMENT.layoutByte)
  const row = adv.floatAt(r, ADVANCEMENT.layoutByte + 4)
  const ok = (v: number | undefined): v is number => v !== undefined && Number.isFinite(v) && v >= 0 && v < 100
  return ok(row) && ok(column) ? [Math.round(row), Math.round(column)] : [0, 0]
}

function comparePlaces(a: number[], b: number[]): number {
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i]! - b[i]!
  return 0
}
