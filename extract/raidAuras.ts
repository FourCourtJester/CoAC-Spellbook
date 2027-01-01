/**
 * The buffs and debuffs the classes put on units, with the server's rules for which of them
 * stack, for Vanguard (the raid planner): data/auras.json. Each aura has its targets,
 * range, duration, the classes, specs and talents that give it and what each of its effects does,
 * and the file has the server's spell groups and every pair of auras that can't both be on a unit.
 *
 * The stacking rules follow the server's: SpellMgr::LoadSpellGroups, LoadSpellGroupStackRules,
 * CheckSpellGroupStackRules and AddSameEffectStackRuleSpellGroups, SpellInfo::LoadSpellSpecific
 * and Aura::CanStackWith.
 */
import {
  AURA_SCHEMA_VERSION,
  type AuraCategory,
  type AuraClash,
  type AuraDataFile,
  type AuraEffect,
  type AuraGroup,
  type AuraProvider,
  type AuraSpecific,
  type AuraTarget,
  type GroupRule,
  type RaidAura,
  type SupportTrack,
  type TalentChoice,
  type TrackFamily,
  type TrackOption,
  type TrackSpell,
} from '../schema/auraSchema.ts'
import type { TalentInfo } from '../schema/schema.ts'
import { choicePairs } from '../schema/talentPairs.ts'
import type { ClassTables, CppRow, ExportedSpell, ScriptSpell } from '../schema/spellSchema.ts'
import { auraName } from './auraNames.ts'
import { isLargestOnly, LARGEST_ONLY } from './largestOnly.ts'
import { rankAt, SCRIPTED_GROUPS } from './classBuffs.ts'
import type { ClientData } from './clientData.ts'
import type { Row } from './dumpArchive.ts'
import type { SpellServerTables } from './spellExport.ts'

/**
 * Aura values the server changes when it loads the spell (OnLoadSpellCustomAttr in its scripts),
 * by spell and aura type. The support tracks' enemy debuffs are -2% damage taken in Spell.dbc and
 * +2% on the server: To The Bone (AscensionBarbarianCompletion.cpp), Dissonance
 * (AscensionGuardianCompletion.cpp), Doused (AscensionPrimalistDouse.cpp) and Flurry
 * (AscensionStormbringerPet.cpp). Gutpiercer (803505) has no such patch (none in live-2026-12-18;
 * AscensionRangerTalents.cpp only applies it), so it keeps -2% as the server does, though its
 * tooltip says it raises damage taken.
 */
export const SERVER_VALUE_PATCHES: Record<number, Record<number, number>> = {
  803513: { 87: 2 },
  803721: { 87: 2 },
  803514: { 87: 2 },
  807464: { 87: 2 },
  // Rage Brew's ranged attack power, the same as its melee (AscensionWitchDoctorCompletion.cpp).
  503751: { 167: 15 },
}

/**
 * The spell a class script checks before it casts an aura, by the aura's spell: the talent or class
 * spell that really gives it. Devotion of Khaz'goroth is kept up while the Templar has its talent
 * (AscensionTemplar.cpp, `HasAura(560096)`); Weaver Form and Vizier Form are taught while the
 * Venomancer has their talents (AscensionVenomancer.cpp); Holy Water Tonic's buff follows the tonic
 * (AscensionWitchHunterTonics.cpp, after casting 802826).
 */
export const SCRIPT_GATES: Record<number, number> = {
  567572: 560096,
  804980: 706940,
  800912: 504798,
  803535: 802826,
}

/**
 * Other changes the server makes to an aura's effects when it loads the spell, by spell and effect
 * index: the aura type, misc or value it becomes, or null for an effect it removes. Sacred Grove's
 * blessing raises healing taken (AscensionPrimalistSacredGrove.cpp); Hero's March on the raid keeps
 * only its proc, not the Guardian's haste (AscensionGuardianCompletion.cpp); Lethargy lowers hit
 * chance (AscensionVenomancerContracts.cpp); Fetid Mark casts nothing, its script reads its stacks
 * (AscensionNecromancerContracts.cpp); no rank of Assault leaves its debuff
 * (AscensionRangerDamage.cpp, ApplyAssaultLegacyTriggerContract), nor of Skulltaker
 * (AscensionXorothContracts.cpp); and the Reaper's Bolstered Form lowers damage taken, not armor, and
 * Essence Binder's debuff lowers attack power (AscensionReaperSpellContracts.cpp).
 */
export const SERVER_EFFECT_PATCHES: Record<number, Record<number, { aura?: number; misc?: number; value?: number } | null>> = {
  800186: { 2: { aura: 118 } },
  803524: { 1: null },
  804979: { 0: { aura: 333, value: -3 }, 1: null },
  706949: { 0: { aura: 4 } },
  803108: { 1: null },
  503099: { 1: null },
  503100: { 1: null },
  503101: { 1: null },
  503102: { 1: null },
  503103: { 1: null },
  503104: { 1: null },
  503105: { 1: null },
  800168: { 1: null },
  802416: { 1: null },
  802417: { 1: null },
  802418: { 1: null },
  802419: { 1: null },
  802420: { 1: null },
  802421: { 1: null },
  803899: { 1: null },
  803900: { 1: null },
  680337: { 0: { aura: 87, misc: 127, value: -25 }, 2: { misc: 0, value: 25 } },
  800437: { 0: { aura: 166, misc: 0, value: -10 } },
}

/**
 * What the class scripts cast that the spell data doesn't say, by the spell it comes from (its first
 * rank, or the rank itself): an aura kept on those around the player, or around what the spell
 * summons, or put on a target the spell hits. Only what does something for others is listed, with the
 * script that casts it: a debuff raising just its caster's damage isn't.
 */
export const SCRIPT_CASTS: Record<number, { casts: number[]; script: string }> = {
  // Knight of Xoroth Pestilences of Conquest, Famine and Apocalypse, on every enemy within 10 yards
  // (War and Death put nothing on them); and the Hellfire Abyssal's aura.
  801053: { casts: [801071], script: 'AscensionXorothAuras.cpp' },
  802344: { casts: [802347], script: 'AscensionXorothAuras.cpp' },
  804786: { casts: [804801], script: 'AscensionXorothAuras.cpp' },
  704247: { casts: [302580], script: 'AscensionXorothSummons.cpp' },
  // Guardian standards: Recovery, Rallying, Spellwarding, Might, Supremacy and Valiance's ranks
  // (each one's `field` in AscensionGuardianStandardData.h); and Hero's March, passed to the raid.
  500260: { casts: [500266], script: 'AscensionGuardianStandards.cpp' },
  500263: { casts: [500265], script: 'AscensionGuardianStandards.cpp' },
  500547: { casts: [500548], script: 'AscensionGuardianStandards.cpp' },
  706805: { casts: [500602], script: 'AscensionGuardianStandards.cpp' },
  800346: { casts: [500299], script: 'AscensionGuardianStandards.cpp' },
  800319: { casts: [800315], script: 'AscensionGuardianStandards.cpp' },
  803931: { casts: [501538], script: 'AscensionGuardianStandards.cpp' },
  803932: { casts: [501539], script: 'AscensionGuardianStandards.cpp' },
  803933: { casts: [501540], script: 'AscensionGuardianStandards.cpp' },
  803934: { casts: [501541], script: 'AscensionGuardianStandards.cpp' },
  803935: { casts: [501542], script: 'AscensionGuardianStandards.cpp' },
  803936: { casts: [501543], script: 'AscensionGuardianStandards.cpp' },
  803937: { casts: [501544], script: 'AscensionGuardianStandards.cpp' },
  803938: { casts: [501545], script: 'AscensionGuardianStandards.cpp' },
  801774: { casts: [803524], script: 'AscensionGuardianCompletion.cpp' },
  // Witch Doctor idols (Serene, Dark, Jungle, Swift), effigies (Shadow, Graven, Cursed) and Voodoo
  // Cauldron. Shadow Effigy casts 504761 too, the same slower casting, which doesn't add up.
  504759: { casts: [504760], script: 'AscensionWitchDoctorSummons.cpp' },
  507082: { casts: [505195], script: 'AscensionWitchDoctorSummons.cpp' },
  507084: { casts: [505212], script: 'AscensionWitchDoctorSummons.cpp' },
  804226: { casts: [804645], script: 'AscensionWitchDoctorSummons.cpp' },
  505339: { casts: [504909], script: 'AscensionWitchDoctorSummons.cpp' },
  506635: { casts: [504767], script: 'AscensionWitchDoctorSummons.cpp' },
  706542: { casts: [506820], script: 'AscensionWitchDoctorSummons.cpp' },
  804684: { casts: [504419], script: 'AscensionWitchDoctorSummons.cpp' },
  // Bloodmage Dark Mark and Blood Mark.
  705731: { casts: [707375], script: 'AscensionBloodmageTalents.cpp' },
  707624: { casts: [707625], script: 'AscensionBloodmageTalents.cpp' },
  // Stormbringer Barometric Pressure's slow, and Crushing Pressure's longer crowd control.
  803563: { casts: [803566], script: 'AscensionStormbringerTalents.cpp' },
  803564: { casts: [803567, 803569], script: 'AscensionStormbringerTalents.cpp' },
  // Primalist Sacred Grove and Primal Totem.
  800180: { casts: [800186], script: 'AscensionPrimalistSacredGrove.cpp' },
  504229: { casts: [806694], script: 'AscensionPrimalistTotem.cpp' },
  // Pyromancer Roaring Pyre, and Cultist Tentacle of Yogg-Saron.
  704278: { casts: [704279], script: 'AscensionPyromancerSummons.cpp' },
  802042: { casts: [802045], script: 'AscensionCultistSummons.cpp' },
  // On the target, from here on. Knight of Xoroth Warbringer, and Impish Pestilence's imp.
  802581: { casts: [803240], script: 'AscensionXorothAbilities.cpp' },
  300398: { casts: [520418, 803255], script: 'AscensionXorothEvents.cpp' },
  // Sun Cleric Horusath Blast and Justicar's Wrath, and Templar Divine Fury.
  500154: { casts: [572050], script: 'AscensionSunClericAbilities.cpp' },
  806980: { casts: [572067], script: 'AscensionSunClericAbilities.cpp' },
  504107: { casts: [572051], script: 'AscensionTemplarAbilities.cpp' },
  // Ranger Swiftshot (on Precision Shot's target) and Highlander.
  705028: { casts: [800578], script: 'AscensionRangerTalents.cpp' },
  707534: { casts: [712428], script: 'AscensionRangerFlowers.cpp' },
  // Necromancer Heartchill, Command: Blight, and the Skeletal Rogue's and Greater Skeletal Warrior's hits.
  801739: { casts: [803677], script: 'AscensionNecromancerAbilities.cpp' },
  504050: { casts: [801534], script: 'AscensionNecromancerSummons.cpp' },
  500969: { casts: [805024], script: 'AscensionNecromancerEvents.cpp' },
  504901: { casts: [570216], script: 'AscensionNecromancerSummons.cpp' },
  // Pyromancer Blaze, Primalist Gaze of Theradras, and Chronomancer Desynchronization and Destabilize Time.
  805500: { casts: [806958], script: 'AscensionPyromancer.cpp' },
  805919: { casts: [572908], script: 'AscensionPrimalistSecondary.cpp' },
  561310: { casts: [561388], script: 'AscensionChronomancerSecondary.cpp' },
  680971: { casts: [570761], script: 'AscensionChronomancerTalents.cpp' },
  // Barbarian Ramhorn Rage, and Starcaller Aspect of the Warden.
  805804: { casts: [805843], script: 'AscensionBarbarianCompletion.cpp' },
  801128: { casts: [805511], script: 'AscensionStarcallerAbilities.cpp' },
  // Cultist Vision of Doom and Psychic Suppression.
  520450: { casts: [520498], script: 'AscensionCultistAuras.cpp' },
  800432: { casts: [803746], script: 'AscensionCultistAuras.cpp' },
  // Venomancer Vulnerability, Necessary Preparations, Blightcap Ingestion, Widowmaker and Parasite.
  574354: { casts: [572056], script: 'AscensionVenomancerEvents.cpp' },
  503919: { casts: [572059], script: 'AscensionVenomancerEvents.cpp' },
  560282: { casts: [800868], script: 'AscensionVenomancerAbilities.cpp' },
  804961: { casts: [800884], script: 'AscensionVenomancerAbilities.cpp' },
  800921: { casts: [807758], script: 'AscensionVenomancerSummons.cpp' },
  // Witch Doctor Loa's Blessing (one of the four at random), Rage Brew, Potion Toss's ingredients
  // (Fish Oil, Frog Bones, Jungle Shrooms) and two mojos (Frog Shrooms, Jungle Thistle).
  705848: { casts: [802207, 802208, 802215, 802216], script: 'AscensionWitchDoctorAbilities.cpp' },
  503750: { casts: [503751], script: 'AscensionWitchDoctorAbilities.cpp' },
  801661: { casts: [802969, 802971, 802973], script: 'AscensionWitchDoctorBrewing.cpp' },
  705851: { casts: [500509], script: 'AscensionWitchDoctorBrewing.cpp' },
  500472: { casts: [572872], script: 'AscensionWitchDoctorBrewing.cpp' },
  // Tinker Replenishment Beacon, on those around it.
  560750: { casts: [560765], script: 'AscensionTinkerSummons.cpp' },
}

/** The support tracks' families: the server's spell group for each (spell_group_stack_rules). */
const TRACK_FAMILY_GROUPS: [number, TrackFamily][] = [
  [2113012, 'hit'],
  [2113005, 'crit'],
  [2113003, 'armor'],
  [2113008, 'haste'],
  [2113001, 'power'],
  [2113009, 'burstHaste'],
]
/** The family an option's friendly aura effects put it in, when its spells are in none of the groups. */
const TRACK_FAMILY_CATEGORIES: Partial<Record<AuraCategory, TrackFamily>> = {
  hit: 'hit',
  crit: 'crit',
  armor: 'armor',
  haste: 'haste',
  attackPower: 'power',
  spellPower: 'power',
}
/** Exhaustion: what the support tracks' level 50 raid cooldowns leave on each target. */
const EXHAUSTION = 573255
/** Followed for the tracks' spells too: SPELL_EFFECT_FORCE_CAST and TRIGGER_SPELL_WITH_VALUE. */
const TRACK_CAST_EFFECTS = new Set([140, 142])
/** How deep the tracks' spells are followed (Flurry's debuff is four casts from the talent). */
const TRACK_DEPTH = 4

/** The effects that put an aura on a unit (SpellEffectInfo::IsUnitOwnedAuraEffect) or the ground. */
export const AURA_EFFECTS = new Set([6, 27, 35, 65, 119, 128, 129, 143, 190])
/** PERSISTENT_AREA_AURA: an aura on the ground (a dynamic object), on those who stand in it. */
const EFFECT_PERSISTENT = 27
/** Area auras: the aura holder passes them on to those around it (SpellEffectInfo::IsAreaAuraEffect). */
export const AREA_EFFECTS = new Set([35, 65, 119, 128, 129, 143, 190])
/** What an area-aura effect reaches, whatever its targets say. */
const AREA_TARGET: Record<number, AuraTarget> = {
  35: 'party',
  65: 'raid',
  119: 'pet',
  128: 'allyArea',
  129: 'enemyArea',
  143: 'owner',
  190: 'pet',
}
/**
 * Effects that cast another spell: TRIGGER_MISSILE, TRIGGER_SPELL, FORCE_CAST,
 * TRIGGER_SPELL_WITH_VALUE, TRIGGER_MISSILE_SPELL_WITH_VALUE, TRIGGER_SPELL_2, and CoA's
 * TRIGGER_SPELL_DURATION and TRIGGER_SPELL_DELAYED (Spell::SpellEffects).
 */
const CAST_EFFECTS = new Set([32, 64, 140, 142, 148, 151, 178, 183])
/** Of those, the ones giving every effect of the spell they cast their own value. */
const VALUE_EFFECTS = new Set([142, 148])
/** Auras doing the same to the first effect: PERIODIC_TRIGGER_SPELL_WITH_VALUE, PROC_TRIGGER_SPELL_WITH_VALUE. */
const VALUE_AURAS = new Set([227, 231])
const EFFECT_LEARN_SPELL = 36
/**
 * Auras that cast another spell: on a proc, or every few seconds. 354 is CoA's own proc, for a share
 * of the damage or healing: the class scripts cast its spell, one by one.
 */
const PROC_AURAS = new Set([42, 231, 354])
const PERIODIC_TRIGGER_AURAS = new Set([23, 227])

/** The implicit targets a unit is picked from, by who: SpellImplicitTargetInfo::_data. */
const UNIT_TARGETS: Record<number, AuraTarget> = {
  1: 'self',
  2: 'enemy',
  3: 'ally',
  4: 'party',
  5: 'pet',
  6: 'enemy',
  15: 'enemyArea',
  16: 'enemyArea',
  20: 'party',
  21: 'ally',
  24: 'enemyArea',
  27: 'owner',
  28: 'enemyArea',
  29: 'allyArea',
  30: 'allyArea',
  31: 'allyArea',
  33: 'party',
  34: 'party',
  35: 'ally',
  37: 'party',
  45: 'ally',
  53: 'enemy',
  54: 'enemyArea',
  56: 'raid',
  57: 'ally',
  58: 'raid',
  59: 'allyArea',
  61: 'raid',
  77: 'enemy',
  92: 'owner',
  93: 'enemyArea',
  104: 'enemyArea',
}
/** TARGET_UNIT_TARGET_ANY: friend or foe, as the spell is meant (by its effect). */
const TARGET_ANY = 25
/** Targets selected as an area or a cone (SpellImplicitTargetInfo::IsArea). */
const AREA_TARGETS = new Set([7, 8, 15, 16, 20, 24, 30, 31, 33, 34, 37, 51, 52, 54, 56, 59, 60, 61, 93, 104, 108])
/** The order targets go in, narrowest first on each side. */
const TARGET_ORDER: AuraTarget[] = ['self', 'pet', 'owner', 'ally', 'allyArea', 'party', 'raid', 'enemy', 'enemyArea']
const HOSTILE_TARGETS = new Set<AuraTarget>(['enemy', 'enemyArea'])

/** spell_group_stack_rules' stack_rule, by number. */
const RULES: GroupRule[] = [
  'default',
  'exclusive',
  'exclusiveFromSameCaster',
  'exclusiveSameEffect',
  'exclusiveHighest',
  'exclusiveStrongest',
]
const RULE_EXCLUSIVE_FROM_SAME_CASTER = 2
const RULE_SAME_EFFECT = 3
/** Rules keeping one aura of the group on a unit, whoever cast it. */
const ONE_AT_A_TIME = new Set([1, 4, 5])
/** CoA's raid groups, whose effect types the server sets (SpellMgr::LoadSpellGroupStackRules). */
const RAID_GROUP_AURAS: Record<number, number[]> = {
  2000180: [166, 167],
  2000181: [290, 52, 57],
  2000182: [192, 216],
  2000183: [333, 54, 55],
  2000184: [79],
}
/** Aura types the server counts as one when it works out a same-effect group's type. */
const SAME_EFFECT_SUBGROUPS = [[138, 192, 140]]

/** Auras that tick, which several casters each keep one of on a unit (Aura::CanStackWith). */
const PERIODIC_AURAS = new Set([3, 226, 8, 23, 24, 64, 53, 162, 21, 20, 227])
const ATTR1_CHANNELED = 0x4 | 0x40
const ATTR3_DOT_STACKING_RULE = 0x80
const ATTR1_NO_THREAT = 0x400
/** AURA_INTERRUPT_FLAG_NOT_SEATED: food and drink. */
const INTERRUPT_NOT_SEATED = 0x40000

/** spell_custom_attr's bits forcing an effect harmful or helpful (SPELL_ATTR0_CU_NEGATIVE_EFFn). */
const negativeBit = (i: number) => 0x1000 << i
const positiveBit = (i: number) => 0x2000000 << i

/** Spell specific slots one of is kept on a unit whoever cast it, and those kept one per caster. */
const SPECIFIC_ANY = new Set([
  'tracker',
  'warlockArmor',
  'mageArmor',
  'elementalShield',
  'magePolymorph',
  'presence',
  'charm',
  'scroll',
  'arcaneBrillance',
  'divineSpirit',
  'food',
  'drink',
  'foodAndDrink',
])
const SPECIFIC_PER_CASTER = new Set(['seal', 'hand', 'aura', 'sting', 'curse', 'aspect', 'judgement', 'warlockCorruption'])
/** CoA talents letting a caster keep a second of a slot (Unit::AscensionSharesSpecificSlot). */
const STING_SPECIALIST = 1590490
const CURSEWEAVER = 1590493

/** A spell's row, with the fields read here defaulted. */
interface SpellRow {
  id: number
  family: number
  flags: [number, number, number]
  dispel: number
  attributesEx: number
  attributesEx3: number
  auraInterruptFlags: number
  targetB: [number, number, number]
  radius: [number, number, number]
  range?: ExportedSpell['range']
}

function spellRow(client: ClientData, id: number): SpellRow | undefined {
  const s = client.exportSpell(id)
  if (!s) return undefined
  return {
    id,
    family: s.spellFamilyName ?? 0,
    flags: s.spellFamilyFlags ?? [0, 0, 0],
    dispel: s.dispel ?? 0,
    attributesEx: s.attributesEx ?? 0,
    attributesEx3: s.attributesEx3 ?? 0,
    auraInterruptFlags: s.auraInterruptFlags ?? 0,
    targetB: s.effectImplicitTargetB ?? [0, 0, 0],
    radius: s.radius ?? [0, 0, 0],
    range: s.range,
  }
}

type Effect = ReturnType<ClientData['spellEffects']>[number]

/**
 * Whether an aura effect harms whoever has it, for an effect whose targets don't say: what it
 * does, and which way its value goes. spell_custom_attr can say otherwise.
 */
export function harmful(aura: number, value: number): boolean {
  if ([3, 89, 53, 64, 162, 5, 7, 12, 26, 27, 25, 6, 2, 177, 33, 193].includes(aura)) return true
  const taken = [14, 87, 113, 114, 125, 126, 255, 271, 205, 179, 187, 188, 197, 330, 308, 184, 185, 186]
  if (taken.includes(aura)) return value > 0
  return value < 0
}

/** Who an effect's aura lands on. */
export function effectTarget(e: { effect: number; aura: number; value: number; target: number }, targetB: number, negative?: boolean): AuraTarget {
  const area = AREA_TARGET[e.effect]
  if (area) return area
  const bad = negative ?? harmful(e.aura, e.value)
  const a = e.target === TARGET_ANY ? (bad ? 'enemy' : 'ally') : UNIT_TARGETS[e.target]
  const b = targetB === TARGET_ANY ? (bad ? 'enemy' : 'ally') : UNIT_TARGETS[targetB]
  // A unit picked around a point or the caster (TargetB) is who the aura lands on.
  const picked = b && (!a || a === 'self') ? b : a
  if (e.effect === EFFECT_PERSISTENT) {
    // On the ground: on those it's meant for who stand in it.
    if (picked && picked !== 'self') return HOSTILE_TARGETS.has(picked) ? 'enemyArea' : 'allyArea'
    return bad ? 'enemyArea' : 'allyArea'
  }
  return picked ?? 'self'
}

/** What an effect does, by its aura type and which way its value goes. */
export function auraCategory(aura: number, misc: number, value: number, hostile: boolean): AuraCategory {
  const lower = value < 0
  switch (aura) {
    case 22:
    case 101:
    case 83:
    case 142:
    case 143:
      // A school mask: bit 1 is armor.
      if (misc & 1) return lower ? 'armorReduction' : 'armor'
      return lower ? 'resistanceReduction' : 'resistance'
    case 123:
    case 280:
    case 338:
      return 'penetration'
    case 87:
      // A school mask: with none the server matches no damage (Abyssal Aura).
      if (!misc) return 'other'
      return lower ? 'damageReduction' : 'damageTaken'
    case 14:
    case 113:
    case 114:
    case 125:
    case 126:
    case 255:
    case 271:
    case 205:
      return lower ? 'damageReduction' : 'damageTaken'
    case 179:
    case 187:
    case 188:
    case 197:
    case 330:
    case 308:
      return 'critTaken'
    case 184:
    case 185:
    case 186:
      return 'hitTaken'
    case 54:
    case 55:
    case 333:
    case 356:
      return 'hit'
    case 52:
    case 57:
    case 71:
    case 290:
    case 350:
      return 'crit'
    case 193:
      return 'attackSpeedSlow'
    case 138:
    case 140:
    case 192:
    case 218:
    case 9:
      return hostile && lower ? 'attackSpeedSlow' : 'haste'
    case 216:
    case 65:
      return hostile && lower ? 'castSpeedSlow' : 'haste'
    case 99:
    case 124:
    case 166:
    case 167:
    case 344:
      return hostile && lower ? 'attackPowerReduction' : 'attackPower'
    case 13:
    case 345:
      return hostile && lower ? 'damageDoneReduction' : 'spellPower'
    case 79:
    case 341:
      return hostile && lower ? 'damageDoneReduction' : 'damageDone'
    case 29:
    case 80:
    case 137:
    case 34:
    case 133:
      return 'stats'
    case 189:
      return 'rating'
    case 240:
      return 'expertise'
    case 115:
    case 118:
    case 135:
    case 136:
    case 319:
      return lower ? 'healingReduction' : 'healing'
    case 24:
    case 21:
    case 85:
    case 110:
    case 84:
      return 'regen'
    case 3:
    case 53:
    case 64:
    case 89:
      return 'dot'
    case 8:
    case 20:
      return 'hot'
    case 69:
    case 317:
      return 'absorb'
    case 10:
      return 'threat'
    case 33:
    case 31:
    case 32:
      return 'movement'
    case 5:
    case 7:
    case 12:
    case 26:
    case 27:
    case 25:
    case 6:
    case 2:
      return 'control'
    case 107:
    case 108:
      return 'spellModifier'
    case 42:
    case 231:
    case 23:
    case 227:
      return 'proc'
    case 4:
    case 226:
      return 'dummy'
    default:
      return 'other'
  }
}

/** The spell specific slot a spell takes: SpellInfo::LoadSpellSpecific. */
export function spellSpecific(row: SpellRow, effects: Effect[], firstRank: number): string | undefined {
  const has = (aura: number) => effects.some((e) => AURA_EFFECTS.has(e.effect) && e.aura === aura)
  if (row.id === 991576 && has(5) && has(56)) return 'magePolymorph'
  const [f0, f1, f2] = row.flags
  switch (row.family) {
    case 0:
      if (row.auraInterruptFlags & INTERRUPT_NOT_SEATED) {
        const food = has(84) || has(20)
        const drink = has(85) || has(21)
        if (food && drink) return 'foodAndDrink'
        if (food) return 'food'
        if (drink) return 'drink'
      } else if ([8118, 8099, 8112, 8096, 8115, 8091].includes(firstRank)) return 'scroll'
      break
    case 3:
      if (f0 & 0x12040000) return 'mageArmor'
      if (f0 & 0x400) return 'arcaneBrillance'
      if (f0 & 0x1000000 && effects.find((e) => e.index === 0)?.aura === 5) return 'magePolymorph'
      break
    case 5:
      if (row.dispel === 2) return 'curse'
      if (f1 & 0x20000020 || f2 & 0x10) return 'warlockArmor'
      if (f1 & 0x10 || f0 & 0x2) return 'warlockCorruption'
      break
    case 6:
      if (f0 & 0x20) return 'divineSpirit'
      break
    case 9:
      if (row.dispel === 4) return 'sting'
      if (f0 & 0x00380000 || f1 & 0x00440000 || f2 & 0x00001010) return 'aspect'
      break
    case 10:
      if (f1 & 0x26000c00 || f0 & 0x0a000000) return 'seal'
      if (f0 & 0x2190) return 'hand'
      if ([20184, 20185, 20186].includes(row.id)) return 'judgement'
      if (f2 & 0x20) return 'aura'
      if (row.id === 41459 || row.id === 41469) return 'seal'
      break
    case 11:
      if (f1 & 0x420 || (f0 & 0x400 && row.attributesEx & ATTR1_NO_THREAT) || row.id === 23552) return 'elementalShield'
      break
    case 15:
      if ([48266, 48263, 48265].includes(row.id)) return 'presence'
      break
  }
  for (const e of effects) {
    if (e.effect !== 6) continue
    if ([6, 128, 2, 177].includes(e.aura)) return 'charm'
    if ((e.aura === 44 && row.id !== 30645) || e.aura === 45 || e.aura === 151) return 'tracker'
  }
  return undefined
}

/** The talent letting a caster keep a second of a spell's slot (Unit::AscensionSharesSpecificSlot). */
function specificException(type: string, row: SpellRow): number | undefined {
  if (type === 'sting') return STING_SPECIALIST
  // Curse of Agony and Curse of Doom take no curse slot with Curseweaver.
  if (type === 'curse' && (row.flags[0] & 0x400 || row.flags[1] & 0x2)) return CURSEWEAVER
  return undefined
}

/** The server's spell groups, read as SpellMgr does. */
export class SpellGroups {
  /** Each group's own rows: spells, and below zero the groups in it. */
  readonly direct = new Map<number, number[]>()
  readonly rules = new Map<number, number>()
  /** Each spell's groups, those holding them through others too, ascending. */
  readonly ofSpell = new Map<number, number[]>()
  /** Each group's spells, those of the groups in it too. */
  readonly spellsOf = new Map<number, Set<number>>()

  constructor(members: Row[] = [], rules: Row[] = []) {
    for (const m of members) {
      const id = Number(m.id)
      const list = this.direct.get(id) ?? []
      list.push(Number(m.spell_id))
      this.direct.set(id, list)
    }
    for (const r of rules) this.rules.set(Number(r.group_id), Number(r.stack_rule))
    const flat = (group: number, seen: Set<number>): number[] => {
      if (seen.has(group)) return []
      seen.add(group)
      return (this.direct.get(group) ?? []).flatMap((s) => (s < 0 ? flat(-s, seen) : [s]))
    }
    for (const group of [...this.direct.keys()].sort((a, b) => a - b)) {
      const spells = new Set(flat(group, new Set()))
      this.spellsOf.set(group, spells)
      for (const spell of spells) {
        const list = this.ofSpell.get(spell) ?? []
        list.push(group)
        this.ofSpell.set(spell, list)
      }
    }
  }

  has(spell: number, group: number): boolean {
    return this.spellsOf.get(group)?.has(spell) ?? false
  }

  /**
   * The rule two spells (first ranks) stack by, and the group it's from: SpellMgr::
   * CheckSpellGroupStackRules. Of the groups both are in, less those where both are in one of the
   * group's own subgroups (whose rule is the one that counts), the first by ID with a rule.
   */
  rule(a: number, b: number): { group: number; rule: number } | undefined {
    for (const group of this.ofSpell.get(a) ?? []) {
      if (!this.has(b, group)) continue
      const nested = (this.direct.get(group) ?? []).some((s) => s < 0 && this.has(a, -s) && this.has(b, -s))
      if (nested) continue
      const rule = this.rules.get(group) ?? 0
      if (rule) return { group, rule }
    }
    return undefined
  }

  /**
   * The aura types a same-effect group counts: the raid groups' set ones, else the commonest aura
   * type among its spells' aura effects (SpellMgr::LoadSpellGroupStackRules). On a tie the server
   * takes whichever its hash set gives first; here, the lowest type.
   */
  sameEffectAuras(group: number, auraTypesOf: (spell: number) => number[]): number[] {
    const set = RAID_GROUP_AURAS[group]
    if (set) return set
    const counts = new Map<number, number>()
    for (const spell of this.spellsOf.get(group) ?? []) {
      for (let aura of auraTypesOf(spell)) {
        aura = SAME_EFFECT_SUBGROUPS.find((g) => g.includes(aura))?.[0] ?? aura
        counts.set(aura, (counts.get(aura) ?? 0) + 1)
      }
    }
    let best = 0
    let bestCount = 0
    for (const [aura, count] of [...counts].sort((x, y) => x[0] - y[0])) {
      if (count > bestCount) [best, bestCount] = [aura, count]
    }
    return SAME_EFFECT_SUBGROUPS.find((g) => g[0] === best) ?? [best]
  }
}

/**
 * The same-effect group that counts an effect: AddSameEffectStackRuleSpellGroups. The raid groups
 * first (for area-aura effects only), then the others, by ID; the first counting its aura type.
 */
export function sameEffectGroup(
  groups: SpellGroups,
  auraTypes: Map<number, number[]>,
  firstRank: number,
  effect: { effect: number; aura: number },
): number | undefined {
  const mine = groups.ofSpell.get(firstRank) ?? []
  for (const raid of [true, false]) {
    for (const group of mine) {
      if ((group >= 2000180 && group <= 2000184) !== raid) continue
      if (groups.rules.get(group) !== RULE_SAME_EFFECT) continue
      if (raid && !AREA_EFFECTS.has(effect.effect)) continue
      if (auraTypes.get(group)?.includes(effect.aura)) return group
    }
  }
  return undefined
}

/** The effects with the server's load-time value changes (SERVER_VALUE_PATCHES). */
export function patchValues<T extends { aura: number; value: number }>(spell: number, list: T[]): T[] {
  const patch = SERVER_VALUE_PATCHES[spell]
  if (!patch) return list
  return list.map((e) => (patch[e.aura] === undefined ? e : { ...e, value: patch[e.aura]! }))
}

/** The effects with the server's other load-time changes (SERVER_EFFECT_PATCHES). */
export function patchEffects<T extends { index: number; aura: number; misc?: number; value?: number }>(spell: number, list: T[]): T[] {
  const patch = SERVER_EFFECT_PATCHES[spell]
  if (!patch) return list
  return list.filter((e) => patch[e.index] !== null).map((e) => ({ ...e, ...patch[e.index] }))
}

/** A value a cast gives the spell it casts: to every effect, or only the first. */
export interface PassedValue {
  value: number
  first?: boolean
}

/**
 * An effect's value, counting what the spell casting it passes. The server always uses the passed
 * one; here only where the spell's own is a placeholder (0 or 1), since a script casting the spell
 * instead leaves its own (Presence of Yogg-Saron's slower casting).
 */
export function passedValue(e: { index: number; value: number }, passed?: PassedValue): number {
  if (!passed || (passed.first && e.index !== 0)) return e.value
  return Math.abs(e.value) <= 1 && Math.abs(passed.value) > 1 ? passed.value : e.value
}

const providerKey = ({ level: _level, ...rest }: AuraProvider) => JSON.stringify(rest)

interface Source {
  spell: number
  first: number
  provider: AuraProvider
  passed?: PassedValue
}

interface Classes {
  id: number
  name: string
  specs?: { id: number; name: string }[]
}

/**
 * Every buff and debuff the classes cast or their talents give at `level`, as auras.json: see
 * schema/auraSchema.ts. Pets and totems cast theirs as creatures, which this doesn't read, but for
 * those in SCRIPT_CASTS.
 */
export function readRaidAuras(
  client: ClientData,
  tables: ClassTables,
  server: SpellServerTables,
  talents: Map<number, TalentInfo[]>,
  classes: Classes[],
  level: number,
  meta: { dataVersion: string; release?: string },
  scripts: ScriptSpell[] = [],
): AuraDataFile {
  const groups = new SpellGroups(server.groupMembers, server.groupRules)
  const effectsOf = new Map<number, Effect[]>()
  const effects = (spell: number) => {
    let list = effectsOf.get(spell)
    if (!list) effectsOf.set(spell, (list = patchEffects(spell, patchValues(spell, client.spellEffects(spell, level)))))
    return list
  }
  const auraEffects = (spell: number) => effects(spell).filter((e) => AURA_EFFECTS.has(e.effect) && e.aura)

  // First ranks: what spell groups list. The server's chains, then the class tables'.
  const firstOf = new Map<number, number>()
  for (const r of server.ranks ?? []) firstOf.set(Number(r.spell_id), Number(r.first_spell_id))
  const addFirst = (spell: number, first: number) => {
    if (!firstOf.has(spell)) firstOf.set(spell, first)
  }
  for (const r of tables.progression ?? []) addFirst(Number(r.spellId), Number(r.firstSpellId))
  // A trainer offer's firstSpellId is the rank it upgrades, not its chain's first: follow it back.
  const upgrades = new Map<number, number>()
  for (const r of tables.trainerOffers ?? []) if (Number(r.firstSpellId)) upgrades.set(Number(r.spellId), Number(r.firstSpellId))
  const offerRoot = (spell: number) => {
    const seen = new Set<number>()
    while (upgrades.has(spell) && !seen.has(spell)) {
      seen.add(spell)
      spell = upgrades.get(spell)!
    }
    return spell
  }
  for (const spell of upgrades.keys()) addFirst(spell, offerRoot(spell))
  for (const r of tables.talentReplacements ?? []) for (const rank of r.ranks) addFirst(rank.spellId, r.ranks[0]!.spellId)
  for (const list of talents.values()) for (const t of list) for (const rank of t.ranks) addFirst(rank.spell, t.ranks[0]!.spell)
  const first = (spell: number) => firstOf.get(spell) ?? spell

  const className = new Map(classes.map((c) => [c.id, c.name]))
  const specName = new Map(classes.flatMap((c) => (c.specs ?? []).map((s) => [s.id, s.name] as const)))
  const provider = (classId: number, via: AuraProvider['via'], extra: Partial<AuraProvider> = {}): AuraProvider => ({
    classId,
    className: className.get(classId) ?? `Class ${classId}`,
    ...extra,
    via,
  })
  const withSpecs = (specs: number[] | undefined) =>
    specs?.length ? { specs, specNames: specs.map((s) => specName.get(s) ?? `Spec ${s}`) } : {}

  // Talents by the spells their ranks are, or teach.
  const talentOf = new Map<string, TalentInfo>()
  const talentKey = (classId: number, spell: number) => `${classId}:${spell}`
  for (const [classId, list] of talents) {
    for (const t of list) {
      for (const rank of t.ranks) {
        talentOf.set(talentKey(classId, rank.spell), t)
        for (const e of effects(rank.spell)) {
          if (e.effect === EFFECT_LEARN_SPELL && e.triggerSpell) talentOf.set(talentKey(classId, e.triggerSpell), t)
        }
      }
    }
  }
  const talentFields = (classId: number, spell: number) => {
    const t = talentOf.get(talentKey(classId, spell))
    return t ? { talent: t.id, talentName: t.name, ...withSpecs(t.spec ? [t.spec] : undefined) } : {}
  }

  const sources: Source[] = []
  // Class spells, by level, at their rank at `level`.
  for (const r of tables.classSpells ?? []) {
    if (Number(r.requiredLevel) > level) continue
    const classId = Number(r.classId)
    const id = Number(r.spellId)
    const spell = rankAt(tables.progression ?? [], classId, id, level)
    sources.push({ spell, first: first(id), provider: provider(classId, 'class', { level: Number(r.requiredLevel) }) })
  }
  // Trainer offers: the highest rank of each by `level`. A trainer sells the later ranks of a talent's
  // replacement spell only to who knows its first, so those stay with the talent (below).
  const replacing = new Set((tables.talentReplacements ?? []).flatMap((r) => r.ranks.map((k) => `${r.classId}:${k.spellId}`)))
  const offers = new Map<string, CppRow>()
  for (const r of tables.trainerOffers ?? []) {
    if (Number(r.requiredLevel) > level || replacing.has(`${r.classId}:${r.spellId}`)) continue
    const id = offerRoot(Number(r.spellId))
    const key = `${r.classId}:${id}`
    const had = offers.get(key)
    if (!had || Number(r.requiredLevel) > Number(had.requiredLevel)) offers.set(key, r)
  }
  for (const [key, r] of offers) {
    const id = Number(key.split(':')[1])
    sources.push({ spell: Number(r.spellId), first: first(id), provider: provider(Number(r.classId), 'trainer', { level: Number(r.requiredLevel) }) })
  }
  // Talents: their top rank, and the spells it teaches.
  for (const [classId, list] of talents) {
    for (const t of list) {
      const top = t.ranks.at(-1)?.spell
      if (!top) continue
      const fields = { talent: t.id, talentName: t.name, ...withSpecs(t.spec ? [t.spec] : undefined) }
      sources.push({ spell: top, first: first(top), provider: provider(classId, 'talent', fields) })
      const learned = (spell: number, depth: number) => {
        for (const e of effects(spell)) {
          if (e.effect !== EFFECT_LEARN_SPELL || !e.triggerSpell) continue
          sources.push({ spell: e.triggerSpell, first: first(e.triggerSpell), provider: provider(classId, 'talent', fields) })
          if (depth < 2) learned(e.triggerSpell, depth + 1)
        }
      }
      learned(top, 1)
    }
  }
  // Spells a spec's spell or talent teaches.
  for (const r of tables.taughtAbilities ?? []) {
    if (r.requiredLevel > level) continue
    const specs = r.specId ? [r.specId] : undefined
    const fields = { ...talentFields(r.classId, r.parentSpellId), ...withSpecs(specs), from: r.parentSpellId, level: r.requiredLevel || undefined }
    if (fields.level === undefined) delete fields.level
    sources.push({ spell: r.spellId, first: first(r.spellId), provider: provider(r.classId, 'taught', fields) })
  }
  // A spec's talent replacing a class spell: its rank at `level`.
  for (const r of tables.talentReplacements ?? []) {
    const ranks = r.ranks.filter((k) => k.requiredLevel <= level)
    const rank = ranks.at(-1)
    if (!rank) continue
    const fields = { ...talentFields(r.classId, r.parentSpellId), ...withSpecs(r.specId ? [r.specId] : undefined), from: r.originalSpellId }
    sources.push({ spell: rank.spellId, first: r.ranks[0]!.spellId, provider: provider(r.classId, 'replacement', fields) })
  }

  // Spells a class's C++ scripts cast (AscensionTemplar.cpp and the like), when the server groups them.
  // A gated one (SCRIPT_GATES) goes to its gate's talent, or its class spell's level; past the level,
  // to no one.
  const gateFields = (classId: number, gate: number): Partial<AuraProvider> | undefined => {
    const talent: Partial<AuraProvider> = talentFields(classId, gate)
    if (talent.talent) return { ...talent, from: gate }
    const row = (tables.classSpells ?? []).find((r) => Number(r.classId) === classId && Number(r.spellId) === gate)
    if (row && Number(row.requiredLevel) > level) return undefined
    return { from: gate, ...(row && { level: Number(row.requiredLevel) }) }
  }
  const scriptClasses = classes.map((c) => ({ id: c.id, prefixes: scriptPrefixes(c.name) }))
  for (const r of scripts) {
    if (!groups.ofSpell.has(first(r.spellId))) continue
    const byClass = new Map<number, string[]>()
    for (const file of r.files) {
      // A pet's spell the file names (a Primalist pet's Acid Spit, which its script only scales):
      // the class doesn't put it on the raid.
      if (r.pet?.includes(file)) continue
      const cls = scriptClasses.filter((c) => c.prefixes.some((p) => file.startsWith(p)))
      if (cls.length === 1) byClass.set(cls[0]!.id, [...(byClass.get(cls[0]!.id) ?? []), file])
    }
    for (const [classId, files] of byClass) {
      const gate = SCRIPT_GATES[r.spellId] ?? SCRIPT_GATES[first(r.spellId)]
      const fields = gate ? gateFields(classId, gate) : {}
      if (fields === undefined) continue
      sources.push({ spell: r.spellId, first: first(r.spellId), provider: provider(classId, 'script', { ...fields, scripts: files }) })
    }
  }

  // What those spells cast in turn: by a proc, an effect, a periodic trigger, a link or a script.
  const linked = new Map<number, number[]>()
  for (const r of server.linked ?? []) {
    const trigger = Number(r.spell_trigger)
    const effect = Number(r.spell_effect)
    if (trigger <= 0 || effect <= 0) continue
    linked.set(trigger, [...(linked.get(trigger) ?? []), effect])
  }
  const direct = sources.length
  type Cast = { spell: number; via: 'triggered' | 'proc' | 'linked'; script?: string; effect?: Effect }
  const triggered = (spell: number): Cast[] => {
    const out: Cast[] = []
    for (const e of effects(spell)) {
      if (!e.triggerSpell) continue
      if (CAST_EFFECTS.has(e.effect)) out.push({ spell: e.triggerSpell, via: 'triggered', effect: e })
      else if (AURA_EFFECTS.has(e.effect) && PROC_AURAS.has(e.aura)) out.push({ spell: e.triggerSpell, via: 'proc', effect: e })
      else if (AURA_EFFECTS.has(e.effect) && PERIODIC_TRIGGER_AURAS.has(e.aura)) out.push({ spell: e.triggerSpell, via: 'triggered', effect: e })
    }
    for (const s of linked.get(spell) ?? []) out.push({ spell: s, via: 'linked' })
    const scripted = SCRIPT_CASTS[spell] ?? SCRIPT_CASTS[first(spell)]
    for (const s of scripted?.casts ?? []) out.push({ spell: s, via: 'triggered', script: scripted!.script })
    return out.filter((t) => t.spell !== spell && client.hasSpell(t.spell))
  }
  // The value a cast passes, at the rank the class has by `level` (a talent's spell is its first rank).
  const passes = (classId: number, spell: number, e?: Effect): PassedValue | undefined => {
    if (!e || !(VALUE_EFFECTS.has(e.effect) || VALUE_AURAS.has(e.aura))) return undefined
    const rank = effects(rankAt(tables.progression ?? [], classId, spell, level)).find((x) => x.index === e.index)
    const value = rank?.triggerSpell === e.triggerSpell ? rank.value : e.value
    return { value, ...(!VALUE_EFFECTS.has(e.effect) && { first: true }) }
  }
  let wave = sources.slice()
  const hop = new Map<Source, number>()
  for (let depth = 1; depth <= 2 && wave.length; depth++) {
    const next: Source[] = []
    for (const s of wave) {
      for (const t of triggered(s.spell)) {
        const { level: _level, ...rest } = s.provider
        const passed = passes(s.provider.classId, s.spell, t.effect)
        const src: Source = { spell: t.spell, first: first(t.spell), provider: { ...rest, via: t.via, from: s.spell, ...(t.script && { scripts: [t.script] }) }, ...(passed && { passed }) }
        hop.set(src, depth)
        next.push(src)
      }
    }
    sources.push(...next)
    wave = next
  }

  // The support tracks' options (free choices) and every spell each gives, followed deeper than the
  // others and through force casts too; what they reach that the rest didn't joins the sources.
  type Link = { spell: number; via?: 'triggered' | 'proc' | 'linked'; from?: number }
  const trackCasts = (spell: number) => [
    ...effects(spell)
      .filter((e) => TRACK_CAST_EFFECTS.has(e.effect) && e.triggerSpell && e.triggerSpell !== spell && client.hasSpell(e.triggerSpell))
      .map((e) => ({ spell: e.triggerSpell, via: 'triggered' as const })),
    ...triggered(spell).map(({ spell, via }) => ({ spell, via })),
  ]
  const chainOf = (talent: TalentInfo): Link[] => {
    const out: Link[] = []
    const seen = new Set<number>()
    let wave: Link[] = [...new Set(talent.ranks.map((r) => r.spell))].map((spell) => ({ spell }))
    for (let depth = 0; depth <= TRACK_DEPTH && wave.length; depth++) {
      const next: Link[] = []
      for (const link of wave) {
        if (seen.has(link.spell) || !client.hasSpell(link.spell)) continue
        seen.add(link.spell)
        out.push(link)
        if (depth < TRACK_DEPTH) for (const t of trackCasts(link.spell)) next.push({ ...t, from: link.spell })
      }
      wave = next
    }
    return out
  }
  const trackTalents: { classId: number; spec: number; talent: TalentInfo; chain: Link[] }[] = []
  for (const [classId, list] of talents) {
    for (const t of list) {
      if (!t.choiceGroup || t.spec === undefined) continue
      trackTalents.push({ classId, spec: t.spec, talent: t, chain: chainOf(t) })
    }
  }
  const sourced = new Set(sources.map((s) => `${s.spell}:${s.provider.talent}`))
  for (const { classId, talent, chain } of trackTalents) {
    const fields = { talent: talent.id, talentName: talent.name, ...withSpecs([talent.spec!]) }
    for (const link of chain) {
      const key = `${link.spell}:${talent.id}`
      if (!link.via || sourced.has(key)) continue
      sourced.add(key)
      sources.push({ spell: link.spell, first: first(link.spell), provider: provider(classId, link.via, { ...fields, from: link.from }) })
    }
  }

  // Which sources count: an aura the spell puts on units; a passive's only when it reaches others
  // (else it's the talent itself); a triggered spell's when it reaches others or is in a group.
  const rows = new Map<number, SpellRow | undefined>()
  const rowOf = (spell: number) => {
    if (!rows.has(spell)) rows.set(spell, spellRow(client, spell))
    return rows.get(spell)
  }
  const customAttr = new Map<number, number>()
  for (const r of server.customAttributes ?? []) customAttr.set(Number(r.spell_id), Number(r.attributes))
  const targetsOf = (spell: number, passed?: PassedValue) => {
    const row = rowOf(spell)
    const attr = customAttr.get(spell) ?? customAttr.get(first(spell)) ?? 0
    return auraEffects(spell).map((own) => {
      const e = { ...own, value: passedValue(own, passed) }
      const negative = attr & negativeBit(e.index) ? true : attr & positiveBit(e.index) ? false : undefined
      return { e, target: effectTarget(e, row?.targetB[e.index] ?? 0, negative) }
    })
  }
  const reachesOthers = (spell: number) => targetsOf(spell).some((t) => t.target !== 'self')
  const inGroup = (spell: number) => groups.ofSpell.has(first(spell))
  const passive = (spell: number) => client.spellRequirements(spell)?.passive ?? false
  const counted = sources.filter((s, i) => {
    if (!auraEffects(s.spell).length || !rowOf(s.spell)) return false
    if (i >= direct) return reachesOthers(s.spell) || inGroup(s.spell)
    if (passive(s.spell)) return reachesOthers(s.spell) || inGroup(s.spell)
    return true
  })

  // One aura per first rank, with every provider.
  const byFirst = new Map<number, { spell: number; providers: AuraProvider[]; passed?: PassedValue }>()
  for (const s of counted) {
    const had = byFirst.get(s.first)
    if (!had) {
      byFirst.set(s.first, { spell: s.spell, providers: [s.provider], ...(s.passed && { passed: s.passed }) })
      continue
    }
    if (!had.passed && s.passed && s.spell === had.spell) had.passed = s.passed
    // The same provider at another level (a later rank's row): keep the earliest level.
    const key = providerKey(s.provider)
    const same = had.providers.find((p) => providerKey(p) === key)
    if (!same) had.providers.push(s.provider)
    else if (s.provider.level !== undefined && (same.level === undefined || s.provider.level < same.level)) same.level = s.provider.level
  }

  // A class script beside another way the class gets the aura is how that way works (Frenzy's
  // script beside the Frenzy talent): its files go on those providers instead. Script providers of
  // one class left on their own become one.
  for (const entry of byFirst.values()) entry.providers = foldScripts(entry.providers)

  // Same-effect groups' aura types, from their spells' aura effects.
  const auraTypes = new Map<number, number[]>()
  for (const [group, rule] of groups.rules) {
    if (rule !== RULE_SAME_EFFECT) continue
    auraTypes.set(group, groups.sameEffectAuras(group, (spell) => client.spellEffects(spell).filter((e) => AURA_EFFECTS.has(e.effect)).map((e) => e.aura)))
  }
  const scripted = new Map<number, number[]>()
  SCRIPTED_GROUPS.forEach((spells, i) => {
    for (const spell of spells) scripted.set(spell, [...(scripted.get(spell) ?? []), -1 - i])
  })

  const auras: RaidAura[] = []
  const info = new Map<number, { row: SpellRow; specific?: AuraSpecific; dynamic: boolean; triggers: Set<number> }>()
  for (const [id, { spell, providers, passed }] of byFirst) {
    const row = rowOf(spell)!
    const fx = targetsOf(spell, passed).map(({ e, target }): AuraEffect => {
      const hostile = HOSTILE_TARGETS.has(target)
      const same = sameEffectGroup(groups, auraTypes, id, e)
      return {
        index: e.index,
        aura: e.aura,
        auraName: auraName(e.aura),
        misc: e.misc,
        ...(e.miscB && { miscB: e.miscB }),
        value: e.value,
        target,
        ...(hostile && { hostile: true as const }),
        ...(AREA_EFFECTS.has(e.effect) && { area: true as const }),
        category: auraCategory(e.aura, e.misc, e.value, hostile),
        ...(same !== undefined && { sameEffectGroup: same }),
        ...(isLargestOnly(e.aura, e.value) && { largestOnly: true as const }),
        ...(e.triggerSpell && (PROC_AURAS.has(e.aura) || PERIODIC_TRIGGER_AURAS.has(e.aura)) && { triggerSpell: e.triggerSpell }),
      }
    })
    const targets = TARGET_ORDER.filter((t) => fx.some((e) => e.target === t))
    const hostile = fx.filter((e) => e.hostile).length
    const kind = hostile === fx.length ? 'debuff' : hostile ? 'mixed' : 'buff'
    const side = targets.filter((t) => HOSTILE_TARGETS.has(t) === (kind !== 'buff'))
    const target = side.at(-1) ?? targets.at(-1)!
    const range = target === 'self' ? 0 : Math.round((kind === 'buff' ? row.range?.maxFriend : row.range?.maxHostile) ?? 0)
    const radius = Math.max(0, ...fx.map((e) => row.radius[e.index] ?? 0))
    const duration = client.spellDuration(spell)
    const stacks = client.spellStacks(spell)
    const all = effects(spell)
    const type = spellSpecific(row, all, id)
    const specific: AuraSpecific | undefined = type
      ? {
          type,
          scope: SPECIFIC_ANY.has(type) ? 'any' : 'sameCaster',
          ...(specificException(type, row) && { exceptTalentSpell: specificException(type, row) }),
        }
      : undefined
    const dynamic = all.filter((e) => AURA_EFFECTS.has(e.effect)).every((e) => e.effect === EFFECT_PERSISTENT)
    info.set(id, { row, specific, dynamic, triggers: new Set(all.map((e) => e.triggerSpell).filter(Boolean)) })
    const isPassive = passive(spell)
    const auraGroups = [...(groups.ofSpell.get(id) ?? []), ...(scripted.get(id) ?? [])]
    const text = client.spellText(spell)
    const icon = client.spellIcon(spell)
    auras.push({
      id,
      spell,
      name: client.spellName(spell) ?? `Spell ${spell}`,
      ...(icon && { icon }),
      ...(text && { text }),
      kind,
      target,
      targets,
      range,
      ...(radius > 0 && { radius: Math.round(radius * 10) / 10 }),
      ...(duration !== undefined && { duration }),
      ...(isPassive && { passive: true as const }),
      ...(stacks > 1 && { maxStacks: stacks }),
      stacksFromSeveralCasters: stacksFromSeveralCasters(groups, id, row, all, isPassive, dynamic, specific),
      ...(specific && { specific }),
      ...(auraGroups.length && { groups: auraGroups }),
      providers: providers.sort((a, b) => a.classId - b.classId || a.via.localeCompare(b.via)),
      effects: fx,
    })
  }
  auras.sort((a, b) => a.id - b.id)

  // Every pair that can't both be on a unit.
  const clashes: AuraClash[] = []
  for (let i = 0; i < auras.length; i++) {
    for (let j = i + 1; j < auras.length; j++) {
      const clash = auraClash(groups, auras[i]!, auras[j]!, info.get(auras[i]!.id)!, info.get(auras[j]!.id)!)
      if (clash) clashes.push(clash)
    }
  }

  // The groups: the server's every one, and the scripted ones auras here are in.
  const out: Record<number, AuraGroup> = {}
  const names = (spells: number[]) => spells.map((s) => client.spellName(s) ?? `Spell ${s}`)
  const descriptions = new Map<number, string>()
  for (const r of server.groupRules ?? []) if (r.description) descriptions.set(Number(r.group_id), String(r.description))
  for (const [id, rows] of [...groups.direct].sort((a, b) => a[0] - b[0])) {
    const ruleId = groups.rules.get(id)
    const spells = rows.filter((s) => s > 0)
    const subgroups = rows.filter((s) => s < 0).map((s) => -s)
    const types = auraTypes.get(id)
    out[id] = {
      id,
      rule: RULES[ruleId ?? 0] ?? 'default',
      ...(ruleId !== undefined && { ruleId }),
      spells,
      spellNames: names(spells),
      ...(subgroups.length && { subgroups }),
      ...(types && { auraTypes: types, auraTypeNames: types.map(auraName) }),
      ...(RAID_GROUP_AURAS[id] && { areaOnly: true as const }),
      ...(descriptions.has(id) && { description: descriptions.get(id) }),
    }
  }
  SCRIPTED_GROUPS.forEach((spells, i) => {
    out[-1 - i] = { id: -1 - i, rule: 'scripted', spells, spellNames: names(spells) }
  })

  // The support tracks: each spec's free choices by level, and each option's spells and family.
  const auraIds = new Set(auras.map((a) => a.id))
  const auraOf = new Map(auras.map((a) => [a.id, a]))
  const trackSpell = (link: Link): TrackSpell => {
    const { spell } = link
    const icon = client.spellIcon(spell)
    const text = client.spellText(spell)
    const cd = client.spellProcInfo(spell)
    const duration = client.spellDuration(spell)
    const spellGroups = groups.ofSpell.get(first(spell))
    return {
      id: spell,
      name: client.spellName(spell) ?? `Spell ${spell}`,
      ...(icon && { icon }),
      ...(text && { text }),
      ...(link.via && { via: link.via, from: link.from }),
      ...(cd?.recoveryTime && { cooldown: cd.recoveryTime }),
      ...(cd?.categoryRecoveryTime && { categoryCooldown: cd.categoryRecoveryTime }),
      ...(duration !== undefined && { duration }),
      ...(passive(spell) && { passive: true as const }),
      ...(spellGroups?.length && { groups: spellGroups }),
      ...(auraIds.has(first(spell)) && { aura: first(spell) }),
    }
  }
  const family = (chain: Link[]): Pick<TrackOption, 'family' | 'familyGroup' | 'lockout'> => {
    for (const [group, family] of TRACK_FAMILY_GROUPS) {
      if (chain.some((l) => groups.has(first(l.spell), group))) return { family, familyGroup: group }
    }
    if (chain.some((l) => l.spell === EXHAUSTION)) return { family: 'raidCooldown', lockout: EXHAUSTION }
    const fx = chain.flatMap((l) => auraOf.get(first(l.spell))?.effects ?? [])
    if (fx.some((e) => e.hostile && e.aura === 87)) return { family: 'damageTaken' }
    for (const e of fx) {
      const found = !e.hostile && TRACK_FAMILY_CATEGORIES[e.category]
      if (found) return { family: found }
    }
    return {}
  }
  const tracks: SupportTrack[] = []
  const bySpec = new Map<string, typeof trackTalents>()
  for (const t of trackTalents) {
    const key = `${t.classId}:${t.spec}`
    bySpec.set(key, [...(bySpec.get(key) ?? []), t])
  }
  for (const list of bySpec.values()) {
    const { classId, spec } = list[0]!
    const tiers = new Map<number, TrackOption[]>()
    const levels = new Map<number, number>()
    for (const { talent, chain } of list) {
      const group = talent.choiceGroup!
      levels.set(group, Math.min(levels.get(group) ?? Infinity, talent.level ?? 0))
      tiers.set(group, [
        ...(tiers.get(group) ?? []),
        {
          talent: talent.id,
          name: talent.name,
          ...(talent.icon && { icon: talent.icon }),
          spells: chain.map(trackSpell),
          ...family(chain),
        },
      ])
    }
    tracks.push({
      classId,
      className: className.get(classId) ?? `Class ${classId}`,
      spec,
      specName: specName.get(spec) ?? `Spec ${spec}`,
      tiers: [...tiers]
        .map(([choiceGroup, options]) => ({ choiceGroup, level: levels.get(choiceGroup)!, options: options.sort((a, b) => a.talent - b.talent) }))
        .sort((a, b) => a.level - b.level || a.choiceGroup - b.choiceGroup),
    })
  }
  tracks.sort((a, b) => a.classId - b.classId || a.spec - b.spec)

  // The trees' either-or spots: the class tree's, and each spec's.
  const talentChoices: TalentChoice[] = []
  for (const [classId, list] of [...talents].sort((a, b) => a[0] - b[0])) {
    const specs = [undefined, ...[...new Set(list.map((t) => t.spec).filter((s) => s !== undefined))].sort((a, b) => a - b)]
    for (const spec of specs) {
      const tree = list.filter((t) => t.spec === spec && !t.choiceGroup)
      const pairs = choicePairs(tree)
      for (const [id, other] of pairs) {
        if (id > other.id) continue
        const pair = [tree.find((t) => t.id === id)!, other]
        talentChoices.push({
          classId,
          className: className.get(classId) ?? `Class ${classId}`,
          ...(spec !== undefined && { spec, specName: specName.get(spec) ?? `Spec ${spec}` }),
          row: other.row!,
          column: other.column!,
          talents: pair.map((t) => ({ id: t.id, name: t.name, ...(t.icon && { icon: t.icon }), spells: t.ranks.map((r) => r.spell) })),
        })
      }
    }
  }
  talentChoices.sort((a, b) => a.classId - b.classId || (a.spec ?? 0) - (b.spec ?? 0) || a.row - b.row || a.column - b.column)

  return {
    schemaVersion: AURA_SCHEMA_VERSION,
    dataVersion: meta.dataVersion,
    ...(meta.release && { release: meta.release }),
    level,
    groups: out,
    auras,
    clashes,
    tracks,
    talentChoices,
    largestOnly: LARGEST_ONLY,
  }
}

/**
 * Providers with each one from a class script (`scripts`: the script itself, or what it casts in
 * turn) folded into the others of its class: an ungated one into every one of them, a gated one into
 * those of its talent. A script only naming the spell also goes into what casts it from the same file
 * (SCRIPT_CASTS: Divine Fury's talent). Its files join theirs. Those left that differ only in their
 * files and level become one.
 */
export function foldScripts(providers: AuraProvider[]): AuraProvider[] {
  const out = providers.map((p) => ({ ...p }))
  const scripted = new Set(out.filter((p) => p.scripts?.length))
  const addFiles = (into: AuraProvider, from: AuraProvider) => {
    into.scripts = [...new Set([...(into.scripts ?? []), ...(from.scripts ?? [])])].sort()
  }
  const bare = ({ scripts: _s, level: _l, ...rest }: AuraProvider) => JSON.stringify(rest)
  for (const p of scripted) {
    const names = p.via === 'script' && p.from === undefined
    const casts = (q: AuraProvider) => names && q.via !== 'script' && q.scripts!.some((f) => p.scripts!.includes(f))
    const others = out.filter((q) => q !== p && q.classId === p.classId && (!scripted.has(q) || casts(q)))
    const into = p.talent !== undefined || p.specs ? others.filter((q) => p.talent !== undefined && q.talent === p.talent) : others
    const twin = into.length ? undefined : out.find((q) => q !== p && scripted.has(q) && bare(q) === bare(p))
    if (!into.length && !twin) continue
    for (const q of into) addFiles(q, p)
    if (twin) {
      addFiles(twin, p)
      if (p.level !== undefined && (twin.level === undefined || p.level < twin.level)) twin.level = p.level
    }
    out.splice(out.indexOf(p), 1)
  }
  return out
}

/** The file name starts of a class's server scripts: AscensionWitchHunter, and AscensionXoroth for Knight of Xoroth. */
export function scriptPrefixes(className: string): string[] {
  const words = className.split(/\s+/)
  const out = [`Ascension${words.join('')}`]
  if (words.includes('of')) out.push(`Ascension${words.at(-1)}`)
  return out
}

/**
 * Whether one caster's copy of an aura stays on a unit beside another caster's: Aura::CanStackWith
 * for the same spell from two casters.
 */
export function stacksFromSeveralCasters(
  groups: SpellGroups,
  id: number,
  row: SpellRow,
  effects: Effect[],
  passive: boolean,
  dynamic: boolean,
  specific?: AuraSpecific,
): boolean {
  // On the ground: always.
  if (dynamic) return true
  if (specific?.scope === 'any') return false
  const rule = groups.rule(id, id)?.rule
  if (rule !== undefined && ONE_AT_A_TIME.has(rule)) return false
  if (row.attributesEx & ATTR1_CHANNELED || row.attributesEx3 & ATTR3_DOT_STACKING_RULE) return true
  const auraFx = effects.filter((e) => AURA_EFFECTS.has(e.effect))
  const targetsArea = (e: Effect) => AREA_TARGETS.has(e.target) || AREA_TARGETS.has(row.targetB[e.index] ?? 0)
  if (auraFx.some((e) => PERIODIC_AURAS.has(e.aura) && !targetsArea(e))) return true
  // The same spell from another caster replaces it, unless it's a passive that isn't an area aura.
  return passive && !auraFx.some((e) => AREA_EFFECTS.has(e.effect))
}

/** Why two auras can't both be on a unit, if they can't: Aura::CanStackWith. */
export function auraClash(
  groups: SpellGroups,
  a: RaidAura,
  b: RaidAura,
  ia: { row: SpellRow; specific?: AuraSpecific; dynamic: boolean; triggers: Set<number> },
  ib: { row: SpellRow; specific?: AuraSpecific; dynamic: boolean; triggers: Set<number> },
): AuraClash | undefined {
  const auras: [number, number] = a.id < b.id ? [a.id, b.id] : [b.id, a.id]
  // Auras on the ground stack with anything, and a spell with the one it casts.
  if (ia.dynamic && ib.dynamic) return undefined
  if (ia.triggers.has(b.spell) || ib.triggers.has(a.spell)) return undefined
  const sa = ia.specific?.type
  const sb = ib.specific?.type
  if (sa && sb) {
    const food = (t: string) => t === 'food' || t === 'drink' || t === 'foodAndDrink'
    const shared = sa === sb || (food(sa) && food(sb) && (sa === 'foodAndDrink' || sb === 'foodAndDrink'))
    if (shared && SPECIFIC_ANY.has(sa)) return { auras, specific: sa }
    if (sa === sb && SPECIFIC_PER_CASTER.has(sa)) {
      // Curseweaver's curses and Sting Specialist's second sting share no slot for the talent's caster.
      return { auras, specific: sa, sameCasterOnly: true }
    }
  }
  const found = groups.rule(a.id, b.id)
  if (found && ONE_AT_A_TIME.has(found.rule)) return { auras, group: found.group, rule: RULES[found.rule] }
  if (found?.rule === RULE_EXCLUSIVE_FROM_SAME_CASTER) return { auras, group: found.group, rule: RULES[found.rule], sameCasterOnly: true }
  // A script's set: one of them on the caster at a time.
  const scripted = (a.groups ?? []).find((g) => g < 0 && (b.groups ?? []).includes(g))
  if (scripted !== undefined) return { auras, group: scripted, rule: 'scripted', sameCasterOnly: true }
  return undefined
}
