/** The client DBC files the pipeline uses, with the field count of the 3.3.5 layout. */
export const DBC_FILES: { name: string; required: boolean; fields: number; use: string }[] = [
  { name: 'Spell', required: true, fields: 234, use: 'spell text, crafting' },
  { name: 'SkillLineAbility', required: true, fields: 14, use: 'crafting professions' },
  { name: 'SpellItemEnchantment', required: true, fields: 38, use: 'socket bonuses, random enchants' },
  { name: 'ItemRandomProperties', required: true, fields: 24, use: 'random enchant rolls (crafted gear)' },
  { name: 'ItemSet', required: true, fields: 53, use: 'set bonuses' },
  { name: 'ItemRandomSuffix', required: false, fields: 29, use: 'random suffix rolls' },
  { name: 'RandPropPoints', required: false, fields: 16, use: 'random suffix stat values' },
  { name: 'SpellDuration', required: false, fields: 4, use: 'durations in spell text' },
  { name: 'SpellRadius', required: false, fields: 4, use: 'radii in spell text' },
  { name: 'ChrClasses', required: false, fields: 60, use: 'class picker (planner)' },
  { name: 'ChrRaces', required: false, fields: 69, use: 'race picker (planner)' },
  { name: 'Talent', required: false, fields: 23, use: 'talents (phase 4)' },
  { name: 'TalentTab', required: false, fields: 15, use: 'talent trees (phase 4)' },
  { name: 'gtCombatRatings', required: false, fields: 1, use: 'rating conversions (planner)' },
  { name: 'gtOCTClassCombatRatingScalar', required: false, fields: 2, use: 'rating conversions (planner)' },
]
