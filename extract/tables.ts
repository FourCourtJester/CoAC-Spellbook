/** World database tables the extractor reads; build-db dumps exactly these. */
export const EXTRACT_TABLES = [
  'item_template',
  'creature_template',
  'creature',
  'creature_loot_template',
  'reference_loot_template',
  'gameobject_template',
  'gameobject',
  'gameobject_loot_template',
  'item_loot_template',
  // What quests send by mail once done.
  'mail_loot_template',
  'npc_vendor',
  'quest_template',
  'quest_template_addon',
  'creature_queststarter',
  'gameobject_queststarter',
  'item_set_names',
  'instance_template',
  'smart_scripts',
  'creature_summon_groups',
  'npc_trainer',
  'trainer_spell',
  'item_enchantment_template',
  'skinning_loot_template',
  'pickpocketing_loot_template',
  'disenchant_loot_template',
  // Characters, for the planner: base stats per class and level, race modifiers, which race and
  // class pairs exist, and CoAC's custom classes.
  'player_class_stats',
  'player_race_stats',
  // CoAC's level-60 base stats, used instead of player_class_stats' with CoA.ClassLevelSixtyStats:
  // per class, and a per race and class adjustment.
  'ascension_class_stats',
  'ascension_race_class_stats',
  'playercreateinfo',
  'ascension_custom_class',
  // What each class can wear and wield: the proficiency spells it starts with or learns.
  'playercreateinfo_spell_custom',
  'ascension_custom_class_spell',
  // Worldforged upgrades: base item -> next rank, its price and the boss that opens it.
  'worldforged_upgrade',
  'coa_dungeon_loot_variant',
  // Which buffs stack: battle and guardian elixirs, flasks, Well Fed.
  'spell_group',
  // Proc rates, for simulators: spell auras' chance, PPM and cooldown, and enchantments' overrides.
  'spell_proc',
  'spell_enchant_proc_data',
  // The spell export for simulators (data/spells.json): coefficients, older proc rules,
  // scripted spells, linked spells, stacking rules, server spell rows and rank chains.
  'spell_bonus_data',
  'spell_proc_event',
  'spell_script_names',
  'spell_linked_spell',
  // The auras spells put on the caster's pet (Wildwalker's Bestial Wrath), for the spell export.
  'spell_pet_auras',
  'spell_group_stack_rules',
  // The server's changes to the client's spells: whole rows, and the texts it sends to players.
  'spell_dbc',
  'coa_client_spell_description',
  'spell_ranks',
  // The server's custom spell attributes (SPELL_ATTR0_CU_*), for the spell export.
  'spell_custom_attr',
]
