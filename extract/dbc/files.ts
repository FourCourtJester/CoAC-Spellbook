/**
 * The client DBC files the pipeline uses, with the field count of the 3.3.5 layout. CoAC's own
 * files have `atLeast`: the count is the fields the server reads, and the client may carry more.
 */
export const DBC_FILES: { name: string; required: boolean; fields: number; atLeast?: boolean; use: string }[] = [
  { name: 'Spell', required: true, fields: 234, use: 'spell text, crafting' },
  { name: 'SkillLineAbility', required: true, fields: 14, use: 'crafting professions' },
  { name: 'SpellItemEnchantment', required: true, fields: 38, use: 'socket bonuses, random enchants' },
  { name: 'ItemRandomProperties', required: true, fields: 24, use: 'random enchant rolls (crafted gear)' },
  { name: 'ItemSet', required: true, fields: 53, use: 'set bonuses' },
  { name: 'ItemExtendedCost', required: false, fields: 16, use: 'vendor token and currency prices' },
  { name: 'Faction', required: false, fields: 57, use: 'faction names for required reputation' },
  { name: 'ItemDisplayInfo', required: false, fields: 25, use: 'item icons' },
  { name: 'ItemRandomSuffix', required: false, fields: 29, use: 'random suffix rolls' },
  { name: 'RandPropPoints', required: false, fields: 16, use: 'random suffix stat values' },
  { name: 'SpellDuration', required: false, fields: 4, use: 'durations in spell text' },
  { name: 'SpellCastTimes', required: false, fields: 4, use: 'cast times (spells.json)' },
  { name: 'SpellRadius', required: false, fields: 4, use: 'radii in spell text' },
  { name: 'SpellRange', required: false, fields: 40, use: 'ranges in spell text' },
  { name: 'SpellDescriptionVariables', required: false, fields: 2, use: 'named values in spell text ($<scalingbp>)' },
  { name: 'ChrClasses', required: false, fields: 60, use: 'class picker (planner)' },
  { name: 'ChrRaces', required: false, fields: 69, use: 'race picker (planner)' },
  { name: 'ChrSpecs', required: false, fields: 65, use: 'specs and their icons (planner)' },
  { name: 'Talent', required: false, fields: 23, use: 'talents (phase 4)' },
  { name: 'TalentTab', required: false, fields: 24, use: 'talent trees (phase 4)' },
  { name: 'gtCombatRatings', required: false, fields: 1, use: 'rating conversions (planner)' },
  { name: 'gtOCTClassCombatRatingScalar', required: false, fields: 2, use: 'rating conversions (planner)' },
  { name: 'gtChanceToMeleeCrit', required: false, fields: 1, use: 'crit from agility (planner)' },
  { name: 'gtChanceToMeleeCritBase', required: false, fields: 1, use: 'crit from agility (planner)' },
  { name: 'gtChanceToSpellCrit', required: false, fields: 1, use: 'spell crit from intellect (planner)' },
  { name: 'gtChanceToSpellCritBase', required: false, fields: 1, use: 'spell crit from intellect (planner)' },
  { name: 'gtRegenMPPerSpt', required: false, fields: 1, use: 'mana regen from spirit (planner)' },
  { name: 'CreatureFamily', required: false, fields: 28, use: 'pet family spells (spells.json)' },
  { name: 'SpellIcon', required: false, fields: 2, use: 'talent icons (planner)' },
  // CoAC's: the spells a modifier without a class mask changes (SpellInfo::IsAffectedBySpellMod).
  { name: 'SpellAffect', required: false, fields: 3, atLeast: true, use: 'modifier targets (spells.json)' },
  // CoAC's talent catalog, as the server reads it (src/server/coa/AscensionCoATalentData.cpp).
  { name: 'CharacterAdvancement', required: false, fields: 74, atLeast: true, use: 'talents (planner)' },
  { name: 'CharacterAdvancementClassTypes', required: false, fields: 5, atLeast: true, use: 'talents (planner)' },
  { name: 'CharacterAdvancementTabTypes', required: false, fields: 2, atLeast: true, use: 'talents (planner)' },
  { name: 'CharacterAdvancementEssence', required: false, fields: 9, atLeast: true, use: 'talent points (planner)' },
  // CoAC's native item scaling ladders (src/server/coa/AscensionNativeItemScaling.cpp).
  { name: 'ItemStat', required: false, fields: 39, atLeast: true, use: 'item scaling ladders (reports/item-scaling.md)' },
]
