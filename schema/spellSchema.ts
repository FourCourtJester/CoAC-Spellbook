/**
 * data/spells.json: the spells a simulator needs, from the client's Spell.dbc with the server's
 * changes to it, and the server's spell tables. Written by the data update next to items.json, with the same dataVersion.
 * The planner doesn't read it; Hourglass does. See docs/updating-data.md.
 */

/**
 * 2: `spells` has the server's rows (spell_dbc) and texts (coa_client_spell_description) in place
 * of the client's, and the spells only the server has. In 1 they were the client's alone.
 */
export const SPELL_SCHEMA_VERSION = 2

type Three = [number, number, number]

/**
 * A Spell.dbc row, as the server has it, under the server's SpellEntry names (DBCStructure.h), first letter lowered.
 * Fields at zero and empty strings are left out, so every field is optional.
 */
export interface SpellEntry {
  id: number
  category?: number
  dispel?: number
  mechanic?: number
  attributes?: number
  attributesEx?: number
  attributesEx2?: number
  attributesEx3?: number
  attributesEx4?: number
  attributesEx5?: number
  attributesEx6?: number
  attributesEx7?: number
  stances?: number
  stancesNot?: number
  targets?: number
  targetCreatureType?: number
  requiresSpellFocus?: number
  facingCasterFlags?: number
  casterAuraState?: number
  targetAuraState?: number
  casterAuraStateNot?: number
  targetAuraStateNot?: number
  casterAuraSpell?: number
  targetAuraSpell?: number
  excludeCasterAuraSpell?: number
  excludeTargetAuraSpell?: number
  castingTimeIndex?: number
  recoveryTime?: number
  categoryRecoveryTime?: number
  interruptFlags?: number
  auraInterruptFlags?: number
  channelInterruptFlags?: number
  procFlags?: number
  procChance?: number
  procCharges?: number
  maxLevel?: number
  baseLevel?: number
  spellLevel?: number
  durationIndex?: number
  powerType?: number
  manaCost?: number
  manaCostPerlevel?: number
  manaPerSecond?: number
  manaPerSecondPerLevel?: number
  rangeIndex?: number
  speed?: number
  modalNextSpell?: number
  stackAmount?: number
  totem?: [number, number]
  reagent?: number[]
  reagentCount?: number[]
  equippedItemClass?: number
  equippedItemSubClassMask?: number
  equippedItemInventoryTypeMask?: number
  effect?: Three
  effectDieSides?: Three
  effectRealPointsPerLevel?: Three
  effectBasePoints?: Three
  effectMechanic?: Three
  effectImplicitTargetA?: Three
  effectImplicitTargetB?: Three
  effectRadiusIndex?: Three
  effectApplyAuraName?: Three
  effectAmplitude?: Three
  effectValueMultiplier?: Three
  effectChainTarget?: Three
  effectItemType?: Three
  effectMiscValue?: Three
  effectMiscValueB?: Three
  effectTriggerSpell?: Three
  effectPointsPerComboPoint?: Three
  /** Each effect's 96-bit spell class mask, as three 32-bit numbers. */
  effectSpellClassMask?: [Three, Three, Three]
  spellVisual?: [number, number]
  spellIconID?: number
  activeIconID?: number
  spellPriority?: number
  spellName?: string
  rank?: string
  description?: string
  toolTip?: string
  manaCostPercentage?: number
  startRecoveryCategory?: number
  startRecoveryTime?: number
  maxTargetLevel?: number
  spellFamilyName?: number
  spellFamilyFlags?: Three
  maxAffectedTargets?: number
  dmgClass?: number
  preventionType?: number
  stanceBarOrder?: number
  effectDamageMultiplier?: Three
  minFactionId?: number
  minReputation?: number
  requiredAuraVision?: number
  totemCategory?: [number, number]
  areaGroupId?: number
  schoolMask?: number
  runeCostID?: number
  spellMissileID?: number
  powerDisplayId?: number
  effectBonusMultiplier?: Three
  spellDescriptionVariableID?: number
  spellDifficultyId?: number
}

/** A spell with its lookup indices resolved, so a simulator needs no other DBC file. */
export interface ExportedSpell extends SpellEntry {
  /** From castingTimeIndex (SpellCastTimes.dbc), in ms. */
  castTime?: { base: number; perLevel: number; min: number }
  /** From durationIndex (SpellDuration.dbc), in ms; -1 is permanent. */
  duration?: { base: number; perLevel: number; max: number }
  /** From rangeIndex (SpellRange.dbc), in yards. */
  range?: { minHostile: number; maxHostile: number; minFriend: number; maxFriend: number }
  /** From effectRadiusIndex (SpellRadius.dbc), per effect, in yards. */
  radius?: Three
  /** The tooltip as the planner renders it, $-variables filled in. */
  text?: string
  /**
   * From spellIconID (SpellIcon.dbc): the icon's name, Interface\\Icons\\<name>.blp in the client
   * and icons/<name in lower case>.png on the site.
   */
  icon?: string
}

/** A row of a server table, under its column names; negative spell IDs kept as the table has them. */
export type ServerRow = Record<string, number | string | null>

/**
 * A row of one of the server's C++ tables (src/server/coa), under its struct's field names in
 * camelCase, with the struct's default where the row leaves a field out. Enum values are their
 * names ("Cast", "AuraStacks"), and bools are booleans.
 */
export type CppRow = Record<string, number | string | boolean>

/** The server's class tables in spells.json, every class's rows; see each key. */
export interface ClassTables {
  /** `ClassSpells` (AscensionCustomClassData.h): the spells a class learns by level. */
  classSpells?: CppRow[]
  /**
   * `SpellbookOfferData::Offers` (mod-spellbook): spells a class trainer sells that `classSpells`
   * leaves out (the Ranger's Weapon Crafts), by classId, requiredLevel, firstSpellId (the rank it
   * upgrades, 0 for a first rank) and spellId.
   */
  trainerOffers?: CppRow[]
  /**
   * `Ranks` (AscensionSpellProgressionData.h): the rank of `firstSpellId` a class has from
   * `requiredLevel`, above level 60 too.
   */
  progression?: CppRow[]
  /** AscensionCustomResourceData.h: custom resources such as the Primalist's Earthshaping. */
  resources?: {
    /** `ResourceDisplays`: classId, spellId, displayMaximum, name. */
    displays?: CppRow[]
    /** `ResourceThresholdRules`: classId, resourceSpellId, amount, thresholdSpellId. */
    thresholds?: CppRow[]
    /**
     * `ResourceGainRules`: classId, firstSpellId, lastSpellId, resourceSpellId, amount, mutation,
     * event, requiredAuraSpellId, forbiddenAuraSpellId, chancePercent.
     */
    gains?: CppRow[]
    /**
     * `NativePowerGainRules`: classId, firstSpellId, lastSpellId, powerType, internalAmount, event,
     * requiredAuraSpellId, forbiddenAuraSpellId, amountSpellId.
     */
    nativePowerGains?: CppRow[]
    /**
     * `ResourceCostRules`: classId, firstSpellId, lastSpellId, resourceSpellId, amount,
     * consumption, preserveCostAuraSpellId, preserveCostChancePercent.
     */
    costs?: CppRow[]
  }
  /**
   * `CoARotationAssist::Rules` (CoARotationData.h, struct `Rule` in CoARotationAssist.h): the
   * one-button `.rotation` command's priority list. Each row is specialization (the planner's spec
   * ID), spell (a name: the highest rank learned), when (Ready, MissingDebuff, HasAura,
   * MissingAura, AuraStacks, TargetAura, TargetHealth, SelfHealth, Mana or Resource), argument (the
   * aura's name; for Resource, "energy" or else runic power), threshold and selfOnly. A spec's rows
   * are in priority order; the first whose condition holds is cast. When holds as:
   * Ready always; MissingDebuff and MissingAura when the aura is absent; HasAura and TargetAura
   * when it's present; AuraStacks and Resource at threshold or more; TargetHealth, SelfHealth and
   * Mana below threshold percent. Adapted from mod-playerbots, not tuned: see the server's
   * docs/coa/rotation-assist.md.
   */
  rotationRules?: CppRow[]
  /**
   * `TalentReplacements` (AscensionTalentReplacementData.h): a talent (`parentSpellId`) that, for
   * a spec, swaps a spell the class has (`originalSpellId`) for another, by level; spec 0 is every
   * spec. `requiresAura` (only when set) makes the swap last while the talent's aura is up, with
   * at least `minAuraStacks` stacks when given.
   */
  talentReplacements?: TalentReplacement[]
  /**
   * `TaughtAbilities` (AscensionTaughtAbilityData.h): a spell (`parentSpellId`) that, for a spec,
   * teaches `spellId` from `requiredLevel`.
   */
  taughtAbilities?: TaughtAbility[]
}

export interface TalentReplacement {
  classId: number
  specId: number
  parentSpellId: number
  originalSpellId: number
  /** The replacing spell's ranks, lowest first, each from `requiredLevel`. */
  ranks: { spellId: number; requiredLevel: number }[]
  requiresAura?: true
  minAuraStacks?: number
}

export interface TaughtAbility {
  classId: number
  specId: number
  requiredLevel: number
  parentSpellId: number
  spellId: number
}

/**
 * A spell the server's C++ scripts in src/server/coa name (one Spell.dbc has), with the files it's
 * in, relative to that folder: where to look for what casts it. CoAC's own files in the core's combat
 * code count too (`../game/Spells/AscensionPooledVitality.h`).
 */
export interface ScriptSpell {
  spellId: number
  files: string[]
  /**
   * The files that name it only as a pet's spell (a `SPELL_PET_` constant), such as the pet
   * abilities AscensionPrimalistTalents.cpp adds attack power to: the pet casts it, or the class
   * casts it on its pet.
   */
  pet?: string[]
}

/**
 * A row of CoAC's SpellAffect.dbc: a spell whose modifiers (ADD_FLAT_MODIFIER,
 * ADD_PCT_MODIFIER) have no class mask changes `affected` instead, or every rank of the spell
 * starting the chain -`affected` when it's below zero. The server checks it for each of the
 * modifier spell's effects that has no mask (SpellInfo::IsAffectedBySpellMod); a modifier with
 * several rows changes each.
 */
export interface SpellAffect {
  modifier: number
  affected: number
}

export interface SpellDataFile {
  schemaVersion: number
  /** The items.json dataVersion these spells go with. */
  dataVersion: string
  /** The items.json release these spells go with; missing when it has none. */
  release?: string
  spells: Record<number, ExportedSpell>
  /** SpellAffect.dbc's rows for the modifier spells in `spells`; missing without the file. */
  spellAffects?: SpellAffect[]
  /** Server rows for the spells in `spells`. A table the world data lacks is missing. */
  server: {
    /** spell_bonus_data: spell power and attack power coefficients. */
    bonus?: ServerRow[]
    /** spell_proc: proc rules. */
    proc?: ServerRow[]
    /** spell_proc_event: older proc rules. */
    procEvent?: ServerRow[]
    /** spell_script_names: spells the server scripts in C++. */
    scripts?: ServerRow[]
    /** spell_linked_spell: spells cast, applied or removed together. */
    linked?: ServerRow[]
    /** spell_pet_auras: the aura (`aura`) a spell (`spell`) puts on the caster's pet; `pet` 0 is any pet. */
    petAuras?: ServerRow[]
    /** spell_group (members) and spell_group_stack_rules (rules) for groups with a spell here. */
    groups?: { members: ServerRow[]; rules: ServerRow[] }
    /** spell_dbc: server rows that add to or replace client spells. `spells` already has them. */
    overrides?: ServerRow[]
    /** spell_ranks: rank chains, which a negative spell ID in the tables above stands for. */
    ranks?: ServerRow[]
    /**
     * spell_custom_attr: spell_id and attributes, a mask of the server's SPELL_ATTR0_CU_* flags
     * (SpellInfo.h), such as 0x100 DIRECT_DAMAGE, 0x8000 IGNORE_ARMOR, 0x100000 BINARY_SPELL,
     * 0x1000 << n NEGATIVE_EFFn and 0x2000000 << n POSITIVE_EFFn. SpellMgr adds more flags in
     * code (LoadSpellInfoCustomAttributes), which aren't here.
     */
    customAttributes?: ServerRow[]
    /** Spells the C++ scripts in src/server/coa name, by spell ID: see `ScriptSpell`. */
    scriptSpells?: ScriptSpell[]
  } & ClassTables
}
