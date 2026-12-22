/**
 * data/auras.json: the buffs and debuffs the classes put on players and enemies, with the
 * server's rules for which of them stack. Written by the data update next to items.json, with the
 * same dataVersion. The planner doesn't read it; Vanguard (the raid planner) does. See
 * docs/updating-data.md.
 */

export const AURA_SCHEMA_VERSION = 1

/**
 * Who an aura lands on, broadest last within each side:
 * - self: the caster only.
 * - pet: the caster's pet; owner: the pet's master (a pet's spell).
 * - ally: one friendly target the caster picks; allyArea: friendly units around a point or the
 *   caster, party or not.
 * - party: the caster's party; raid: the caster's raid.
 * - enemy: one enemy; enemyArea: enemies around a point, the caster or the target.
 */
export type AuraTarget = 'self' | 'pet' | 'owner' | 'ally' | 'allyArea' | 'party' | 'raid' | 'enemy' | 'enemyArea'

/**
 * spell_group_stack_rules, as the server applies them (SpellMgr::CheckSpellGroupStackRules,
 * Aura::CanStackWith):
 * - default: no rule; the group is only a part of others (see `AuraGroup.subgroups`).
 * - exclusive: one of the group's auras on a unit at a time, whoever cast them; the newer replaces.
 * - exclusiveFromSameCaster: one per caster; different casters' stack.
 * - exclusiveSameEffect: they all stay on, but of the effects the group counts (`auraTypes`), only
 *   the largest (by absolute value) for each stat applies. See `AuraEffect.sameEffectGroup`.
 * - exclusiveHighest: one at a time; a weaker one can't replace a stronger.
 * - exclusiveStrongest: one at a time; the strongest is kept.
 * - scripted: no spell group; a server script removes the others when one is cast (below zero).
 */
export type GroupRule =
  | 'default'
  | 'exclusive'
  | 'exclusiveFromSameCaster'
  | 'exclusiveSameEffect'
  | 'exclusiveHighest'
  | 'exclusiveStrongest'
  | 'scripted'

export interface AuraGroup {
  id: number
  rule: GroupRule
  /** The stack_rule number (0 to 5); missing for a group without a rule row or a scripted one. */
  ruleId?: number
  /** The group's own spells (first ranks), without its subgroups'. */
  spells: number[]
  /** The spells' names, in the same order. */
  spellNames: string[]
  /** Groups whose spells belong to this one too (spell_group rows with a negative spell_id). */
  subgroups?: number[]
  /**
   * For exclusiveSameEffect: the aura types (numbers) the group counts. The server sets them for
   * its raid groups 2000180-2000184 and takes the commonest aura type of the group's spells for
   * the others.
   */
  auraTypes?: number[]
  auraTypeNames?: string[]
  /**
   * For the raid groups 2000180-2000184: only area-aura effects (party, raid and the like) are
   * counted, so a talent's personal copy of the stat isn't (SpellMgr::IsEffectInSameEffectStackGroup).
   */
  areaOnly?: true
  /** The server's note on the group (spell_group_stack_rules.description), when it has one. */
  description?: string
}

/**
 * What an effect does, for telling raid buffs apart. The value's sign and the effect's target say
 * which way: armorReduction and damageTaken are debuffs on enemies, for instance, and hit with a
 * negative value on an enemy makes it miss more.
 */
export type AuraCategory =
  | 'armor'
  | 'armorReduction'
  | 'resistance'
  | 'resistanceReduction'
  | 'penetration'
  | 'damageTaken'
  | 'damageReduction'
  | 'critTaken'
  | 'hitTaken'
  | 'hit'
  | 'crit'
  | 'haste'
  | 'attackSpeedSlow'
  | 'castSpeedSlow'
  | 'attackPower'
  | 'attackPowerReduction'
  | 'spellPower'
  | 'damageDone'
  | 'damageDoneReduction'
  | 'stats'
  | 'rating'
  | 'expertise'
  | 'healing'
  | 'healingReduction'
  | 'regen'
  | 'dot'
  | 'hot'
  | 'absorb'
  | 'threat'
  | 'movement'
  | 'control'
  | 'spellModifier'
  | 'proc'
  | 'dummy'
  | 'other'

export interface AuraEffect {
  /** Which of the spell's three effects (0 for the first). */
  index: number
  /** The aura type: its number, and the server's name for it (SpellAuraDefines.h). */
  aura: number
  auraName: string
  /** The effect's misc value: a school mask for resistances and damage, a stat, a rating mask. */
  misc: number
  miscB?: number
  /** The amount at the level cap (a percent for _PCT and _PERCENT auras). */
  value: number
  target: AuraTarget
  /** Lands on enemies. */
  hostile?: true
  /** Applied by an area-aura effect (party, raid, friend, enemy, pet, owner). */
  area?: true
  category: AuraCategory
  /**
   * The exclusiveSameEffect group that counts this effect: of all the auras on a unit with
   * effects in the same group, only the largest value (absolute) applies to each stat. Aura types
   * for different stats don't compete: melee/ranged haste (192) and spell haste (216) in 2000182,
   * melee (166) and ranged attack power (167) in 2000180. Types for the same stat do, on a player:
   * MOD_CRIT_PCT (290) with weapon crit (52) and with spell crit (57) in 2000181, and
   * ASCENSION_MOD_HIT_CHANCE_ALL_PCT (333) with weapon hit (54) and with spell hit (55) in 2000183
   * (Unit::GetTotalAuraModifier with two types).
   */
  sameEffectGroup?: number
  /**
   * Its aura type counts only the largest on a unit, whatever the spell groups say, and this
   * effect's value is on the side that does (see `AuraDataFile.largestOnly`).
   */
  largestOnly?: true
  /** For proc auras: the spell the proc casts. */
  triggerSpell?: number
}

/**
 * How a class gets an aura:
 * - class: a spell the class learns by level (or from its trainer: trainer).
 * - talent: a talent's spell, or a spell its rank teaches.
 * - taught: a spell a spec's spell or talent teaches (TaughtAbilities).
 * - replacement: a spec's talent replacing one of the class's spells (TalentReplacements).
 * - proc, triggered, linked: cast by another aura's proc, by another spell's effect, or with
 *   another spell (spell_linked_spell); `from` is that spell. Triggered covers what a class script
 *   casts for it too, itself or through what it summons (a standard, an idol), with `scripts`.
 * - script: the class's C++ scripts on the server cast it (`scripts` names the files). Only spells
 *   in one of the server's spell groups are read this way.
 */
export interface AuraProvider {
  classId: number
  className: string
  /** The specs that get it; missing for every spec of the class. */
  specs?: number[]
  specNames?: string[]
  /** The talent that grants it (TalentInfo.id in items.json), when one does. */
  talent?: number
  talentName?: string
  via: 'class' | 'trainer' | 'talent' | 'taught' | 'replacement' | 'proc' | 'triggered' | 'linked' | 'script'
  from?: number
  /**
   * The server's class scripts (src/server/coa) that cast it: for script, those naming the spell; on
   * another provider, a script folded into it (Frenzy's script beside the Frenzy talent), or the one
   * casting it for `from`.
   */
  scripts?: string[]
  /** The level the class learns it at, when the tables give one. */
  level?: number
}

/** The spell-specific slots the server keeps one of (SpellInfo::GetSpellSpecific). */
export interface AuraSpecific {
  /** The server's SpellSpecificType, lower-cased without its prefix: 'seal', 'aspect', 'curse'... */
  type: string
  /**
   * any: one of this type on a unit, whoever cast it (armors, presences, elemental shields).
   * sameCaster: one of this type per caster (seals, auras, stings, curses, aspects).
   */
  scope: 'any' | 'sameCaster'
  /** A talent that lets the caster keep a second one (Sting Specialist, Curseweaver). */
  exceptTalentSpell?: number
}

export interface RaidAura {
  /** The first rank: what spell groups list. */
  id: number
  /** The rank at the level cap. */
  spell: number
  name: string
  icon?: string
  text?: string
  /** buff: every aura effect lands on friendly units; debuff: on enemies; mixed: some of each. */
  kind: 'buff' | 'debuff' | 'mixed'
  /** Its broadest target: an enemy one for a debuff or mixed aura, a friendly one for a buff. */
  target: AuraTarget
  /** Every target its aura effects have, in AuraTarget order. */
  targets: AuraTarget[]
  /** Cast range in yards: the friendly range for a buff, the hostile one otherwise; 0 for self. */
  range: number
  /** The largest radius of its aura effects, in yards; missing when none has one. */
  radius?: number
  /** How long it lasts in ms; -1 until cancelled; missing when Spell.dbc gives none. */
  duration?: number
  /** A passive: always on while learned (a talent's aura). */
  passive?: true
  /** The most stacks it builds to. */
  maxStacks?: number
  /**
   * Whether copies from several casters stay on one unit together (DoTs and HoTs do). False: a
   * second caster's replaces the first's.
   */
  stacksFromSeveralCasters: boolean
  specific?: AuraSpecific
  /** The spell groups it's in (with the groups that hold those), ascending; see `groups`. */
  groups?: number[]
  providers: AuraProvider[]
  effects: AuraEffect[]
}

/**
 * Two auras that can't both be on a unit, as the server works it out for the pair
 * (Aura::CanStackWith): from any two casters (`sameCasterOnly` missing) or only from one caster.
 */
export interface AuraClash {
  /** The two first ranks, lower first. */
  auras: [number, number]
  /** The group whose rule decides, when one does; else `specific` does. */
  group?: number
  rule?: GroupRule
  specific?: string
  sameCasterOnly?: true
}

/**
 * What a support track option gives, which the other support specs' options in the same family
 * give too:
 * - hit, crit, armor, haste: the stat for the raid.
 * - power: attack power and spell power for the raid.
 * - burstHaste: a haste burst for the raid, which leaves a debuff that stops the next.
 * - damageTaken: a debuff that makes an enemy take more damage.
 * - raidCooldown: a cooldown that empowers the raid for a while and leaves Exhaustion (`lockout`)
 *   on each target, which stops any of the family landing again until it fades.
 */
export type TrackFamily = 'hit' | 'crit' | 'armor' | 'haste' | 'power' | 'burstHaste' | 'damageTaken' | 'raidCooldown'

/** A spell a support track option gives: the talent's own, or one cast by those in turn. */
export interface TrackSpell {
  id: number
  name: string
  icon?: string
  text?: string
  /** How it comes: missing for the talent's own spell; else cast by `from`. */
  via?: 'triggered' | 'proc' | 'linked'
  from?: number
  /** Its cooldown, and its category's, in ms; missing when none. */
  cooldown?: number
  categoryCooldown?: number
  /** How long it lasts in ms; -1 until cancelled; missing when Spell.dbc gives none. */
  duration?: number
  passive?: true
  /** The spell groups it's in (with those holding them), ascending; see `AuraDataFile.groups`. */
  groups?: number[]
  /** Its first rank's entry in `auras`, when it puts an aura there. */
  aura?: number
}

export interface TrackOption {
  /** TalentInfo.id in items.json. */
  talent: number
  name: string
  icon?: string
  /** Every spell it gives: its own first, then each one those cast, in the order they're reached. */
  spells: TrackSpell[]
  family?: TrackFamily
  /**
   * The server's spell group for the family (2113xxx), when one of the option's spells is in it.
   * Missing when the server keeps the option out of the group, as it does for a few: then the
   * option stacks with the family's others.
   */
  familyGroup?: number
  /** For raidCooldown: the Exhaustion aura each target is left with. */
  lockout?: number
}

/** One pick of a support track: a free choice (CharacterAdvancement group) of one of two options. */
export interface TrackTier {
  choiceGroup: number
  /** The level it opens at. */
  level: number
  options: TrackOption[]
}

/** A support spec's track: its free choices, by level. The server keeps one pick per tier. */
export interface SupportTrack {
  classId: number
  className: string
  spec: number
  specName: string
  tiers: TrackTier[]
}

/**
 * Two talents the game's talent window draws in one spot of a tree (an octagon): a character
 * learns one of them, not both. The server doesn't check it; the window does.
 */
export interface TalentChoice {
  classId: number
  className: string
  /** The spec whose tree it's in; missing for the class tree. */
  spec?: number
  specName?: string
  row: number
  column: number
  talents: { id: number; name: string; icon?: string; spells: number[] }[]
}

/**
 * An aura type the server never adds up: it takes the single largest of them on the unit
 * (Unit::GetMaxPositiveAuraModifier and GetMaxNegativeAuraModifier, or their ByMiscValue and
 * ByMiscMask forms), whatever the auras' spell groups.
 * - per: what the largest is taken within: the whole type; each misc value (a dispel type or a
 *   mechanic); or each school, among the auras whose misc mask holds that school.
 * - sign: which side is largest-only. With both, the largest positive and the largest negative
 *   each apply. On the other side the type adds up as usual, if the server reads it at all.
 */
export interface LargestOnlyAura {
  aura: number
  auraName: string
  per: 'type' | 'misc' | 'school'
  sign: 'positive' | 'negative' | 'both'
  /** How it combines with other aura types, and the server's exceptions. */
  note?: string
}

export interface AuraDataFile {
  schemaVersion: number
  /** The items.json dataVersion these auras go with. */
  dataVersion: string
  release?: string
  /** The level cap the values are worked out at. */
  level: number
  /** Every group an aura here is in, by ID. */
  groups: Record<number, AuraGroup>
  auras: RaidAura[]
  /** Every pair of auras here that the server keeps from stacking, by group or spell slot. */
  clashes: AuraClash[]
  /** The support specs' tracks. */
  tracks: SupportTrack[]
  /** The talent trees' either-or picks (the support tracks' are in `tracks`). */
  talentChoices: TalentChoice[]
  /** The aura types the server counts only the largest of, by aura type. */
  largestOnly: LargestOnlyAura[]
}
