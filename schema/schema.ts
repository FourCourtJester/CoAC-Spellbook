/**
 * Shared data schema: the shape of the generated JSON in data/, plus the game enums both the
 * extraction scripts and the app need. Enum values come from the server source
 * (src/server/game/Entities/Item/ItemTemplate.h in the CoAC server).
 */

/** Bump when the JSON shape changes in a way the app must know about. */
export const SCHEMA_VERSION = 7

/** item_template.stat_typeN values (ItemModType), mapped to the keys used in the JSON. */
export const STAT_KEYS = {
  0: 'mana',
  1: 'health',
  3: 'agility',
  4: 'strength',
  5: 'intellect',
  6: 'spirit',
  7: 'stamina',
  12: 'defenseRating',
  13: 'dodgeRating',
  14: 'parryRating',
  15: 'blockRating',
  16: 'hitMeleeRating',
  17: 'hitRangedRating',
  18: 'hitSpellRating',
  19: 'critMeleeRating',
  20: 'critRangedRating',
  21: 'critSpellRating',
  22: 'hitTakenMeleeRating',
  23: 'hitTakenRangedRating',
  24: 'hitTakenSpellRating',
  25: 'critTakenMeleeRating',
  26: 'critTakenRangedRating',
  27: 'critTakenSpellRating',
  28: 'hasteMeleeRating',
  29: 'hasteRangedRating',
  30: 'hasteSpellRating',
  31: 'hitRating',
  32: 'critRating',
  33: 'hitTakenRating',
  34: 'critTakenRating',
  35: 'resilienceRating',
  36: 'hasteRating',
  37: 'expertiseRating',
  38: 'attackPower',
  39: 'rangedAttackPower',
  40: 'feralAttackPower',
  41: 'spellHealing',
  42: 'spellDamage',
  43: 'manaRegen',
  44: 'armorPenetrationRating',
  45: 'spellPower',
  46: 'healthRegen',
  47: 'spellPenetration',
  48: 'blockValue',
} as const satisfies Record<number, string>

/** CoAC stats that items carry as equip spells rather than item stats. */
export const SPELL_STAT_KEYS = ['pvePower', 'pvpPower'] as const

export type StatKey = (typeof STAT_KEYS)[keyof typeof STAT_KEYS] | (typeof SPELL_STAT_KEYS)[number]

export const STAT_LABELS: Record<StatKey, string> = {
  mana: 'Mana',
  health: 'Health',
  agility: 'Agility',
  strength: 'Strength',
  intellect: 'Intellect',
  spirit: 'Spirit',
  stamina: 'Stamina',
  defenseRating: 'Defense Rating',
  dodgeRating: 'Dodge Rating',
  parryRating: 'Parry Rating',
  blockRating: 'Block Rating',
  hitMeleeRating: 'Melee Hit Rating',
  hitRangedRating: 'Ranged Hit Rating',
  hitSpellRating: 'Spell Hit Rating',
  critMeleeRating: 'Melee Crit Rating',
  critRangedRating: 'Ranged Crit Rating',
  critSpellRating: 'Spell Crit Rating',
  hitTakenMeleeRating: 'Melee Hit Avoidance Rating',
  hitTakenRangedRating: 'Ranged Hit Avoidance Rating',
  hitTakenSpellRating: 'Spell Hit Avoidance Rating',
  critTakenMeleeRating: 'Melee Crit Avoidance Rating',
  critTakenRangedRating: 'Ranged Crit Avoidance Rating',
  critTakenSpellRating: 'Spell Crit Avoidance Rating',
  hasteMeleeRating: 'Melee Haste Rating',
  hasteRangedRating: 'Ranged Haste Rating',
  hasteSpellRating: 'Spell Haste Rating',
  hitRating: 'Hit Rating',
  critRating: 'Crit Rating',
  hitTakenRating: 'Hit Avoidance Rating',
  critTakenRating: 'Crit Avoidance Rating',
  resilienceRating: 'Resilience Rating',
  hasteRating: 'Haste Rating',
  expertiseRating: 'Expertise Rating',
  attackPower: 'Attack Power',
  rangedAttackPower: 'Ranged Attack Power',
  feralAttackPower: 'Feral Attack Power',
  spellHealing: 'Healing',
  spellDamage: 'Spell Damage',
  manaRegen: 'Mana per 5 sec.',
  armorPenetrationRating: 'Armor Penetration Rating',
  spellPower: 'Spell Power',
  healthRegen: 'Health per 5 sec.',
  spellPenetration: 'Spell Penetration',
  blockValue: 'Block Value',
  pvePower: 'PvE Power',
  pvpPower: 'PvP Power',
}

/** item_template.InventoryType values for equippable items. */
export const INVENTORY_TYPES = {
  1: 'Head',
  2: 'Neck',
  3: 'Shoulder',
  4: 'Shirt',
  5: 'Chest',
  6: 'Waist',
  7: 'Legs',
  8: 'Feet',
  9: 'Wrist',
  10: 'Hands',
  11: 'Finger',
  12: 'Trinket',
  13: 'One-Hand',
  14: 'Off Hand',
  15: 'Ranged',
  16: 'Back',
  17: 'Two-Hand',
  18: 'Bag',
  19: 'Tabard',
  20: 'Robe',
  21: 'Main Hand',
  22: 'Off Hand',
  23: 'Held In Off-hand',
  24: 'Ammo',
  25: 'Thrown',
  26: 'Ranged',
  27: 'Quiver',
  28: 'Relic',
} as const satisfies Record<number, string>

export const QUALITY_NAMES = ['Poor', 'Common', 'Uncommon', 'Rare', 'Epic', 'Legendary', 'Artifact', 'Heirloom'] as const

export const RESISTANCES = ['holy', 'fire', 'nature', 'frost', 'shadow', 'arcane'] as const
export type Resistance = (typeof RESISTANCES)[number]

/** How an item can be obtained. */
export type SourceType =
  /** Creature loot. `id` is the creature template entry. */
  | 'drop'
  /** Gameobject loot (chests, nodes). `id` is the gameobject template entry. */
  | 'object'
  /** Sold by a vendor. `id` is the creature template entry. */
  | 'vendor'
  /** Quest reward. `id` is the quest ID. */
  | 'quest'
  /** Found inside another item (bags, boxes, caches). `id` is the container's item ID. */
  | 'container'
  /** Crafted from a recipe. `id` is the recipe item's ID. */
  | 'crafted'
  /**
   * An upgrade of another item: a Worldforged rank bought from the Guardian of Time, or a crafted
   * item raised a tier with a profession upgrade kit. `id` is the item upgraded.
   */
  | 'upgrade'

/** What something costs: money in copper, honor and arena points, and items (tokens, marks). */
export interface ItemCost {
  money?: number
  honor?: number
  arena?: number
  items?: { id: number; count: number }[]
}

/** Reputation ranks, as item_template.RequiredReputationRank numbers them. */
export const REPUTATION_RANKS = ['Hated', 'Hostile', 'Unfriendly', 'Neutral', 'Friendly', 'Honored', 'Revered', 'Exalted'] as const

export interface ItemSource {
  type: SourceType
  /** Entry of the creature, gameobject, quest, or container item. Omitted when `count` > 1. */
  id?: number
  name?: string
  /** Maps where the source is available. Empty when the location is unknown. */
  maps: number[]
  /** Drop chance in percent, when known and the same for every collapsed source. */
  chance?: number
  /**
   * Difficulty for drops, and for containers that only drop on one: 1 Heroic, 2 Mythic, 3 Ascended.
   * Omitted for Normal, and for a collapsed entry (`count`) whose sources are of several.
   */
  difficulty?: number
  /**
   * The in-game event a drop or container is only there during ("Winter Veil"). The item stays in the
   * data after the event ends. Set for the event sources the config names, not for every one.
   */
  event?: string
  /** For crafted items: the profession and the skill rank the recipe needs. */
  profession?: string
  skillRank?: number
  /** How a drop or container source gives the item, when it isn't plain loot. */
  via?: 'skinning' | 'pickpocketing' | 'disenchanting'
  /** For crafted items: the materials one craft uses. */
  reagents?: { id: number; count: number }[]
  /** For vendors: the price. For an enchant's quest: what it asks for (a libram, tokens, gold). */
  cost?: ItemCost
  /** For an enchant's quest: the reputation needed to pick it up. */
  reputation?: { faction: number; rank: number }
  /** When many sources of one type share an item (world drops), they are collapsed into one entry. */
  count?: number
  /** For upgrades: the raid boss whose defeat opens the rank, when one is needed. */
  unlockedBy?: string
}

/**
 * How often the server casts a proc, read from item_template, SpellItemEnchantment, Spell.dbc and
 * the spell_proc and spell_enchant_proc_data tables. One of `ppm`, `chance` or `weapon` is set:
 * - `ppm`: procs per minute; the chance per hit is the weapon's speed in seconds × ppm / 60 (×100
 *   for a percentage). An aura's PPM on a spell event uses the spell's cast time, 1.5 s at least.
 * - `chance`: a flat chance per eligible hit or event, in percent.
 * - `weapon`: the server's normalized weapon chance: main hand speed in seconds × 1.8%, off hand
 *   speed × 1.6% (about 1.08 and 0.96 procs per minute).
 * Talents that change proc chances (SPELLMOD_CHANCE_OF_SUCCESS) aren't applied.
 */
export interface ProcRate {
  ppm?: number
  chance?: number
  weapon?: true
  /** Time after a proc before it can proc again, in milliseconds. */
  cooldown?: number
}

/** An aura that procs: its rate and what can trigger it. */
export interface AuraProc extends ProcRate {
  /** The events that can trigger it: the server's PROC_FLAG_* bits (4 melee auto attack done, 0x10000 spell damage done, ...). */
  procFlags: number
  /** Procs before the aura is used up, when it has charges. */
  charges?: number
}

/** A spell an item applies; see Item.spells. */
export interface ItemSpell {
  id: number
  trigger: number
  proc?: ProcRate
  /** spellcooldown_N, when not -1. */
  cooldown?: number
  /** spellcategory_N, when not 0. */
  category?: number
  /** spellcategorycooldown_N, when not -1. */
  categoryCooldown?: number
  /** spellcharges_N, when not 0. */
  charges?: number
}

export interface Item {
  id: number
  name: string
  quality: number
  itemLevel: number
  requiredLevel: number
  inventoryType: number
  class: number
  subclass: number
  /** Bitmask of allowed classes; -1 means all. */
  allowableClass: number
  /** Bitmask of allowed races; -1 means all. */
  allowableRace: number
  bonding: number
  /** Maximum number a character can hold (unique-equipped when 1). 0 means no limit. */
  maxCount: number
  stats: Partial<Record<StatKey, number>>
  armor?: number
  block?: number
  resistances?: Partial<Record<Resistance, number>>
  damage?: { min: number; max: number; school: number }[]
  /** Weapon speed in milliseconds. */
  delay?: number
  sockets?: number[]
  socketBonus?: number
  itemSet?: number
  /**
   * Spells the item applies, by trigger: 0 on use, 1 on equip, 2 chance on hit. A chance on hit
   * carries how often the server casts it (`proc`); an equip spell that procs has its rate in
   * ItemDataFile.procs.
   *
   * The rest are the slot's item_template fields, left out at their defaults. As the server has it
   * (Player::AddSpellAndCategoryCooldowns), when `cooldown` or `categoryCooldown` is there (0 or
   * more) the item's `cooldown`, `category` and `categoryCooldown` are used, missing ones as 0 and
   * -1; with neither, the spell's own (spells.json `recoveryTime`, `category`,
   * `categoryRecoveryTime`). Milliseconds. `charges`: 0 unlimited; above 0 that many, the item
   * kept; below 0 that many, the item used up with the last.
   */
  spells?: ItemSpell[]
  /**
   * Set when the item rolls a random enchant ("of the Bear"). The possible rolls are in
   * ItemDataFile.randomEnchants[group] (kind "property") or randomSuffixes[group] (kind "suffix").
   * Suffix rolls scale with the item: `factor` is its suffix factor (see data/randomEnchant.ts).
   */
  randomEnchant?: { kind: 'property' | 'suffix'; group: number; factor?: number }
  /** Set for items whose stats scale with level (heirlooms). The stats above are then not final. */
  scalingStatDistribution?: number
  /** Reputation needed to buy or use the item: a Faction.dbc ID and a REPUTATION_RANKS index. */
  reputation?: { faction: number; rank: number }
  /** Icon file name from ItemDisplayInfo.dbc ("INV_Helmet_03"), when the client data has it. */
  icon?: string
  /** CoAC's item category from the description ("Worldforged", "Heroic Dungeon", "Sanguine"). */
  tag?: { text: string; color?: string }
  /** Flavour text, without the category tag. May contain |c colour codes. */
  description?: string
  sources: ItemSource[]
  /** The next rank of this item that is available (a Worldforged or crafted upgrade): the planner lists only the top one. */
  upgradesTo?: number
  /** Earliest content phase in which the item is obtainable. */
  phase: number
}

export interface MapInfo {
  id: number
  name: string
  type: 'world' | 'dungeon' | 'raid' | 'battleground' | 'arena'
  phase: number
}

/** What an enchantment (socket bonus, random suffix) gives. */
export interface EnchantmentData {
  text: string
  stats?: Partial<Record<StatKey, number>>
  resistances?: Partial<Record<Resistance, number>>
  /** Equip spells it applies; their text is in ItemDataFile.spells. */
  spells?: number[]
}

/** One possible roll of a random enchant group. */
export interface RandomEnchantOption {
  /**
   * The game's ID for this roll (ItemRandomProperties or ItemRandomSuffix): the same on every item
   * that can roll it, and what share links write. Missing from data extracted before 2026-12-04.
   */
  id?: number
  /** Name suffix, for example "of the Bear". */
  suffix: string
  /** Chance of this roll, in percent. */
  chance: number
  enchantments: number[]
  /** Random suffixes only: each enchantment's share of the item's suffix factor, out of 10000. */
  allocation?: number[]
}

export interface ItemSetData {
  name: string
  items: number[]
  /** Spell granted once `pieces` items of the set are equipped. */
  bonuses: SetBonus[]
}

/**
 * A set bonus: its spell, granted once `pieces` items of the set are worn (every worn item counts,
 * two of one ring included, as the server counts them), and what of it are item stats at the level
 * cap. Stats are missing from data extracted before 2026-12-10.
 */
export interface SetBonus {
  pieces: number
  spell: number
  stats?: Partial<Record<StatKey, number>>
  armor?: number
  resistances?: Partial<Record<Resistance, number>>
  /** Some or all of it isn't item stats (a proc, a percentage, a condition): in its text only. */
  partial?: true
}

export interface ItemDataFile {
  schemaVersion: number
  /** Hash of the item content. Changes whenever the data changes; the app uses it as a cache key. */
  dataVersion: string
  /**
   * The data's release: the server's live tag and which of our builds of it this is
   * (`2026-11-28+2` for the second data built from `live-2026-11-28`). Missing when the data
   * wasn't built from a live tag.
   */
  release?: string
  /** The world-database archive the data was extracted from. */
  source: {
    archive: string
    sha256: string
    sourceRevision: string
    /** Commit of the server repository whose SQL updates were applied. */
    serverCommit?: string
    /** The server's live-* tag on that commit, when it has one. */
    serverTag?: string
    /** False when the data was read from the package alone, without the server's SQL updates. */
    updatesApplied: boolean
  }
  /** Highest content phase included. */
  phase: number
  maps: MapInfo[]
  items: Item[]
  /** Tooltip text of every spell an item, enchantment or set bonus refers to, by spell ID. */
  spells: Record<number, string>
  /**
   * For the spells in `spells` that are auras which proc (Hand of Justice's equip spell, a set
   * bonus with a chance on hit), how often they proc, by spell ID. Missing from data extracted
   * before 2026-12-05 or from a world database without the spell_proc table.
   */
  procs?: Record<number, AuraProc>
  /** Socket bonuses and random enchant effects, by enchantment ID. */
  enchantments: Record<number, EnchantmentData>
  /** Possible rolls for each random property group, by group ID. */
  randomEnchants: Record<number, RandomEnchantOption[]>
  /** Possible rolls for each random suffix group, by group ID. */
  randomSuffixes: Record<number, RandomEnchantOption[]>
  itemSets: Record<number, ItemSetData>
  /**
   * Names of items the data refers to but may not include: set pieces, crafting materials, and
   * tokens or marks in vendor prices.
   */
  itemRefs: Record<number, { name: string; quality: number; icon?: string }>
  /** Faction names, for required reputation. */
  factions: Record<number, string>
  /** Playable classes and races, for the planner. Missing from data extracted before it existed. */
  characters?: CharacterData
  /** Enchants players can put on gear. Missing from data extracted before they were. */
  enchants?: Enchant[]
  /** Flasks, elixirs, food and weapon oils whose buffs change stats. Missing from data extracted before they were. */
  consumables?: Consumable[]
}

/**
 * `preview.json`: what the next phase adds, for planners to show ahead of time, marked as not live
 * yet. The manifest lists it as `files.preview` only while there is something to preview; once the
 * phase opens, its items move to `items.json`. Nothing in `items.json` refers to it.
 *
 * It holds only what `items.json` doesn't: lay `spells`, `itemSets`, `itemRefs` and the other
 * tables over that file's to read the items.
 */
export interface PreviewDataFile {
  /** The same as `items.json`'s: its records have the same shapes. */
  schemaVersion: number
  dataVersion: string
  release?: string
  /** The coming phase, on the same scale as `ItemDataFile.phase` (always higher than it). */
  phase: number
  /** The coming phase's name ("Zul'Gurub"). */
  name: string
  /** Maps that open with the phase. */
  maps: MapInfo[]
  /** Items that become obtainable with the phase. None of them is in `items.json`. */
  items: Item[]
  enchants: Enchant[]
  consumables: Consumable[]
  /** Live items that upgrade into a preview item once the phase opens: live item ID to preview item ID. */
  upgrades: Record<number, number>
  /** Sources that live items gain with the phase, by item ID, on top of the ones they have. */
  sources: Record<number, ItemSource[]>
  spells: Record<number, string>
  procs?: Record<number, AuraProc>
  enchantments: Record<number, EnchantmentData>
  randomEnchants: Record<number, RandomEnchantOption[]>
  randomSuffixes: Record<number, RandomEnchantOption[]>
  itemSets: Record<number, ItemSetData>
  itemRefs: ItemDataFile['itemRefs']
  factions: Record<number, string>
}

/**
 * How a consumable stacks, as the server's spell groups say: one battle and one guardian elixir, or
 * a flask in place of both; one Well Fed; one oil or stone on each weapon.
 */
export type ConsumableKind = 'flask' | 'battleElixir' | 'guardianElixir' | 'food' | 'weapon'

/** A consumable item whose buff changes stats while it lasts. */
export interface Consumable {
  /** The item. */
  id: number
  name: string
  quality: number
  icon?: string
  kind: ConsumableKind
  /** The game's text for what it does ("Increases Strength by 25 for 1 hour."). */
  text: string
  /** What it gives at `CharacterData.level`, counted in the planner's totals while it's chosen. */
  effects: TalentEffect[]
  /** Weapon oils and stones: the weapons they go on (bits 1 << weapon subclass); any when missing. */
  weapons?: number
  /**
   * Flasks, elixirs and food: the buff's spell while it's up (food's Well Fed), as an add-on export
   * lists the character's buffs. Missing from data extracted before 2026-12-07.
   */
  buff?: number
  /** Weapon oils and stones: the temporary SpellItemEnchantment they put on the weapon. */
  enchantment?: number
  /**
   * Weapon oils and stones: the enchantment's name, which the weapon's tooltip shows while it's on
   * ("Brilliant Wizard Oil (30 min)"), as an add-on export names it.
   */
  enchantmentName?: string
  /**
   * Weapon oils and stones: how often the enchantment's chance-on-hit spells are cast, by spell ID
   * (a Ranger's Nerve Venom); their text is in ItemDataFile.spells. Not counted in the totals.
   */
  procs?: Record<number, ProcRate>
  /** Only these classes can use it (an allowableClass mask: Firestones, Spellstones); any when missing. */
  classMask?: number
  requiredLevel?: number
  sources: ItemSource[]
  /** Earliest content phase in which it can be had. */
  phase: number
}

/**
 * A permanent enchant: an enchanting formula, an armor kit, an arcanum. The items it takes are
 * `itemClass` (2 weapons, 4 armor), narrowed by the subclasses in `subclassMask` (bits 1 << subclass)
 * and the inventory types in `inventoryTypeMask` (bits 1 << inventory type); a missing mask means any.
 */
export interface Enchant {
  /** The spell that applies it. */
  id: number
  /**
   * The SpellItemEnchantment it puts on the item: what the game's item links carry, so an add-on
   * link (`*` in `g`) names the enchant by it.
   */
  enchantment?: number
  /** The spell's name ("Enchant Bracer - Superior Strength", "Lesser Arcanum of Voracity"). */
  name: string
  icon?: string
  /** The enchantment's own text ("+9 Strength"); level-scaled values in it are those at level 70. */
  text: string
  /** The game's text for the spell that applies it ("Permanently enchant a melee weapon to increase Agility by 15."). */
  description?: string
  /** The item that applies it, for enchants an item puts on (armor kits, arcanums, signets). */
  item?: number
  itemClass: number
  subclassMask?: number
  inventoryTypeMask?: number
  /** What it gives at `CharacterData.level`, counted in the planner's totals. */
  stats: Partial<Record<StatKey, number>>
  armor?: number
  resistances?: Partial<Record<Resistance, number>>
  /** Spells it adds that aren't stats (a chance on hit); their text is in ItemDataFile.spells. */
  spells?: number[]
  /**
   * How often its chance-on-hit spells (Crusader's Holy Strength) are cast, by spell ID. An equip
   * spell that procs has its rate in ItemDataFile.procs instead.
   */
  procs?: Record<number, ProcRate>
  /** Part of what it does isn't in `stats` (a proc, weapon damage, a percentage). */
  partial?: true
  /** Only characters with this profession at `rank` can use it (ring enchants: enchanters). */
  requiredSkill?: { profession: string; rank: number }
  requiredLevel?: number
  sources: ItemSource[]
  /** Earliest content phase in which it can be had. */
  phase: number
}

/** The five primary stats. */
export type PrimaryStats = Record<'strength' | 'agility' | 'stamina' | 'intellect' | 'spirit', number>

/** A spec's role in a group. Its icon is `icons/role_<role>.png`. */
export type SpecRole = 'tank' | 'healer' | 'damage' | 'support'

export interface SpecInfo {
  id: number
  name: string
  /** The client's spec token ("TACTICS"): the talent tree backgrounds are found by it. */
  token?: string
  icon?: string
  primaryStat?: string
  /**
   * Its role, from the client's ChrSpecs.dbc. A support spec (one with a support track) is
   * "support" though most also deal damage.
   */
  role?: SpecRole
  description?: string
}

export interface ClassInfo {
  /** Class ID: its bit in an item's allowableClass mask is 1 << (id - 1). */
  id: number
  name: string
  /** The client's class token ("BARBARIAN"). */
  token?: string
  /** The class colour from the client, as #rrggbb. */
  color?: string
  /** The class icon: the client's class icon, else its first spec's icon. */
  icon?: string
  /** The class's specs, in the game's order. */
  specs?: SpecInfo[]
  /** Power type: 0 mana, 1 rage, 2 focus, 3 energy, 6 runic power. */
  power: number
  /** CoAC custom classes: the standard class whose rules they follow, and their main stat. */
  fallback?: number
  primaryStat?: string
  /** Races that can be this class. */
  races: number[]
  /** What the class can wear and wield; missing in data extracted before it was recorded. */
  proficiency?: Proficiency
  /** Base health, mana and primary stats at `CharacterData.level`. */
  base: PrimaryStats & { health: number; mana: number }
  /**
   * Per race (by race ID), added to `base` and the race's stats at `CharacterData.level`: CoAC's
   * level-60 stats give each race and class pair its own totals. Missing when no race needs one.
   */
  raceStats?: Record<number, Partial<PrimaryStats>>
  /**
   * Rating for 1% (1 point of skill for defense, 1 expertise) at `CharacterData.level`, from the
   * client's gtCombatRatings and the class's gtOCTClassCombatRatingScalar. Missing in data
   * extracted without them.
   */
  ratings?: Partial<Record<RatingKind, number>>
  /**
   * Crit chance from agility (melee and ranged) and from intellect (spells) at
   * `CharacterData.level`, from the client's gtChanceTo*Crit tables. Missing in data extracted
   * without them.
   */
  crit?: { melee?: CritCurve; spell?: CritCurve }
  /**
   * Mana regenerated each second per point of Spirit, before the square root of Intellect, at
   * `CharacterData.level` (the client's gtRegenMPPerSpt). Missing in data extracted without it.
   */
  regen?: number
  /**
   * The class's talent trees (the class tree and each spec's), from CoAC's CharacterAdvancement
   * catalog, each in the order it shows. Missing in data extracted without it.
   */
  talents?: TalentInfo[]
  /**
   * The points to spend at `CharacterData.level`: in the class tree, and in the active spec's tree
   * (CharacterAdvancementEssence). Missing in data extracted without it: the planner then assumes
   * 26 and 25, the level 60 budget.
   */
  talentPoints?: { class: number; spec: number }
  /**
   * The class's stances and long buffs it casts on itself (an hour's buff, an aura, a stance), at
   * their rank at `CharacterData.level`: conditionals the player switches on, one at a time in each
   * exclusive group. Missing in data extracted without them.
   */
  buffs?: ClassBuff[]
}

/** A stance or a long buff the class casts on itself, as a conditional. */
export interface ClassBuff {
  /** The spell's first rank: how characters and share links save it. */
  id: number
  /** The rank the class has at `CharacterData.level`: what it gives. */
  spell: number
  name: string
  icon?: string
  /** The rank's tooltip text. */
  text?: string
  /** A stance (it lasts until cancelled), rather than a buff with a duration. */
  stance?: true
  /**
   * The exclusive groups it's in: only one buff of a group is up at a time (the server's spell
   * groups, as a Greater buff and its buff; below zero, those a server script keeps, as the
   * Guardian's formations).
   */
  groups?: number[]
  /** What it gives the caster, counted while switched on. */
  effects: TalentEffect[]
  /** Talents that make it stronger, while they're learned. */
  boosts?: BuffBoost[]
  /**
   * Its other spells whose aura means it's up: other ranks, and a Greater copy left out as the
   * same conditional. For reading an add-on export's buffs. Missing from data extracted before
   * 2026-12-07.
   */
  auras?: number[]
  /**
   * The talent that teaches it (Aspect of the Cosmos, Burning Blade): the class has it only while that
   * talent is learned. Missing for the spells every class member learns, and from data extracted
   * before 2026-12-22, which left talent-taught buffs out.
   */
  talent?: number
}

/**
 * A talent that makes a class buff stronger: so much more of its effects at each rank, as the
 * server's spell modifiers do (Bellowing Voice: shouts 20% stronger).
 */
export interface BuffBoost {
  /** The talent (CharacterAdvancement entry), counted at the rank learned. */
  talent: number
  /** How much more at each rank: points, or percent with `percent`. */
  ranks: number[]
  percent?: true
  /** The buff's effects it adds to, by their place in `effects`; absent for all of them. */
  effects?: number[]
}

/** What a talent changes. Percentage-point targets (crit, hit, haste...) are always in percent. */
export type TalentTarget =
  | 'strength'
  | 'agility'
  | 'stamina'
  | 'intellect'
  | 'spirit'
  | 'allStats'
  | 'health'
  | 'mana'
  | 'armor'
  | 'attackPower'
  | 'rangedAttackPower'
  | 'spellPower'
  | 'manaRegen'
  /** The share of Spirit's mana regeneration that continues while casting, in percent. */
  | 'manaRegenCasting'
  | 'spellPenetration'
  /** The share of the target's armor ignored, in percent (Mace Training). */
  | 'armorPenetration'
  | 'blockValue'
  | 'hitMelee'
  | 'hitSpell'
  | 'critMelee'
  | 'critSpell'
  | 'hasteMelee'
  | 'hasteSpell'
  | 'dodge'
  | 'parry'
  | 'block'
  | 'expertise'
  | 'defense'
  | `${Resistance}Resistance`
  /**
   * A combat rating, in rating points (hitRating, critMeleeRating...). With `percent`, it raises the
   * rating itself: Spectre Strength's 10% makes 200 armor penetration rating 220.
   */
  | StatKey
  /** A stat effect the planner doesn't model: listed, never counted. */
  | 'other'

/**
 * A stat another one is worked out from: a primary stat, or a total the server reads (scripts or
 * auras taking a share of it). `intellectMana` is the mana Intellect gives; `armor` the character's
 * armor; `attackPower` its melee attack power; `dodgeParryRating` its dodge and parry ratings added
 * up; `critSpellRating` its spell crit rating; `blockRating` its block rating;
 * `armorPenetrationRating` its armor penetration rating before any percent raising that rating
 * (Spectre Strength's).
 */
export type StatSource =
  | keyof PrimaryStats
  | 'intellectMana'
  | 'armor'
  | 'attackPower'
  | 'dodgeParryRating'
  | 'critSpellRating'
  | 'blockRating'
  | 'armorPenetrationRating'

export interface TalentEffect {
  target: TalentTarget
  value: number
  /** A percentage of the stat (+10% Strength) rather than points. */
  percent?: boolean
  /**
   * A percentage of the base value only (base stats and gear's stats, base health, gear's armor),
   * applied before points from other effects are added; other percentages apply to the total.
   */
  base?: true
  /** Points from another stat: `value` percent of it (Attack Power equal to 75% of Strength). */
  from?: StatSource
  /** A server script changes how it counts: Body Builder only counts while Strength is below Agility. */
  special?: 'bodyBuilder'
  /**
   * Only for spells of these schools of magic (SpellSchoolMask: 2 Holy, 4 Fire... 126 all): spell
   * power, crit or hit the planner shows on a line of the school's own, not in the general total.
   */
  schools?: number
  /**
   * Only with these weapons (bits 1 << weapon subclass): counted for the attacks made with a fitting
   * weapon, as the server does (Mace Specialization's expertise for a mace in the main hand, Gun
   * Specialization's crit for a gun in the ranged slot).
   */
  weapons?: number
  /**
   * Only while the character holds one of these weapons (bits 1 << weapon subclass) in the main hand,
   * off hand or ranged slot: then counted in full, as the server keeps the aura while any equipped
   * weapon fits (Sword Training's haste with a sword in either hand).
   */
  held?: number
  /**
   * A debuff the character puts on enemies (+3% chance to hit them with spells): counted while the
   * player says it's kept up on the target.
   */
  debuff?: true
  /**
   * Why the planner doesn't count it: only in a form, only with some armor (a shield) or one school of
   * magic, a buff the player casts rather than always on, a buff from a proc, healing rather than
   * damage, or an effect it doesn't model. In a form, a cast buff or a proc's buff is a conditional:
   * counted while the player switches it on.
   */
  notCounted?: 'form' | 'weapon' | 'school' | 'active' | 'proc' | 'healing' | 'unmodelled'
  /** A proc's buff stacking this many times, counted at its most (the value is for all of them). */
  stacks?: number
  /**
   * A cast buff's or a proc's: the spell whose aura on the character means it's up, as an add-on
   * export lists the character's buffs. Missing from data extracted before 2026-12-07.
   */
  aura?: number
  /**
   * A form's: the forms it's counted in (bits 1 << (form - 1), Spell.dbc's stance mask), as an
   * add-on export names the character's form. Missing from data extracted before 2026-12-07.
   */
  forms?: number
}

export interface TalentRank {
  spell: number
  /** The rank's tooltip text. */
  text: string
  effects: TalentEffect[]
}

export interface TalentInfo {
  /** The CharacterAdvancement entry. */
  id: number
  name: string
  icon?: string
  /** The spec whose tree it's in; absent for the class tree. */
  spec?: number
  /**
   * Granted without spending points (the spec's identity passive, and level grants, once what it
   * `requires` is learned).
   */
  automatic?: boolean
  /**
   * A free choice: talents sharing a group are options of one pick (a support's track, one per
   * tier); the player picks at most one.
   */
  choiceGroup?: number
  /** The level a choice opens at: orders a track's tiers. */
  level?: number
  /** Its row and column in its tree, from 0 at the top left. */
  row?: number
  column?: number
  /** Points each rank costs in its tree; absent for a free talent (granted, or a choice). */
  cost?: number
  /** Points spent in its tree, on talents that unlock sooner, before it unlocks. */
  unlock?: number
  /**
   * Talents to learn first, at any rank. A granted talent is granted only when each is learned; a
   * spec talent granted with the spec doesn't wait for class tree talents the player buys.
   */
  requires?: number[]
  /**
   * The talents in its tree that the game draws a line from to it (its ConnectedNodes): usually
   * the ones just above it, so the lines branch down the tree from its root.
   */
  connects?: number[]
  /**
   * The specs that learn it with the spec, at rank 1 in the class tree: its points come out of the
   * class tree's, and it can't be unlearned while the spec is active.
   */
  signature?: number[]
  /** What the talent lets the character wield. */
  wield?: Wield
  /** An ability the player casts, rather than a passive: a square in the tree, a passive a circle. */
  ability?: boolean
  ranks: TalentRank[]
}

/**
 * Weapons a talent lets a character wield, by the server's rules (`Player::CanTitanGrip`,
 * `Player::CanUseTwoHandWithShield`, `TalentProficiencies`).
 */
export interface Wield {
  /**
   * A two-hander in each hand (Titan's Grip, Burning Commander, Valkyr's Grip): any two-handed
   * weapon but a staff or a fishing pole, and a polearm only with `polearms`.
   */
  titanGrip?: boolean
  polearms?: boolean
  /** Dual wield, for a class that otherwise can't. */
  dualWield?: boolean
  /** Two-handed weapons (bits 1 << weapon subclass) that may go with a shield. */
  shield?: number
  /**
   * Weapon subclasses the talent teaches the character to use, beyond its class's (Shieldlord's
   * Strength: two-handed maces; Polearm Training: polearms).
   */
  weapons?: number[]
  /** Armor subclasses the talent teaches (Thane's Guard, Pavise Crossbowman: shields). */
  armor?: number[]
}

/** A crit chance from a stat: `base` plus `perPoint` for each point of the stat, in percent. */
export interface CritCurve {
  base: number
  perPoint: number
}

/** The combat ratings the planner converts. */
export type RatingKind =
  | 'defense'
  | 'dodge'
  | 'parry'
  | 'block'
  | 'hitMelee'
  | 'hitRanged'
  | 'hitSpell'
  | 'critMelee'
  | 'critRanged'
  | 'critSpell'
  | 'resilience'
  | 'hasteMelee'
  | 'hasteRanged'
  | 'hasteSpell'
  | 'expertise'
  | 'armorPenetration'

/** Armor and weapon subclasses a class may use (item class 4 and 2), and whether it can dual wield. */
export interface Proficiency {
  armor: number[]
  weapons: number[]
  dualWield: boolean
  /** The class knows Parry and Block: it has a chance to parry and to block. */
  canParry?: boolean
  canBlock?: boolean
}

export interface RaceInfo {
  id: number
  name: string
  icon?: string
  /** Added to the class's base stats. */
  stats: PrimaryStats
  /** The race's passive abilities that change stats, always on. */
  traits?: RaceTrait[]
}

export interface RaceTrait {
  spell: number
  name: string
  icon?: string
  /** The tooltip text. */
  text: string
  effects: TalentEffect[]
  /** Only these classes have it (an allowableClass-style mask); every class when absent. */
  classMask?: number
}

export interface CharacterData {
  /** The level the base stats are for: the current phase's level cap. */
  level: number
  classes: ClassInfo[]
  races: RaceInfo[]
}
