import type { ItemCost, ItemSource, SourceType } from '../schema/schema.ts'
import type { TableSource } from './dumpArchive.ts'
import type { VendorList } from './config.ts'
import { inferCreatureMaps, type SummonEdge } from './placement.ts'

/**
 * Works out how each item can be obtained, and where.
 *
 * The chains followed:
 * - creature_template.lootid -> creature_loot_template (-> reference_loot_template, recursively);
 *   the creature's spawns in `creature` give the maps. Heroic templates (difficulty_entry_N) have
 *   no spawns of their own and take the maps of their base creature.
 * - gameobject_template (chests, fishing holes) Data1 -> gameobject_loot_template; spawns in
 *   `gameobject` give the maps.
 * - npc_vendor -> the vendor creature's spawns.
 * - quest_template rewards -> quest givers in creature_queststarter / gameobject_queststarter.
 * - quest_template_addon.RewardMailTemplateID -> mail_loot_template: what a quest sends by mail once
 *   done, a reward like any other.
 * - item_loot_template: items inside containers take the locations of the container's sources.
 */

/** A source before collapsing: always a single entity. */
export interface RawSource {
  type: SourceType
  id: number
  name: string
  maps: number[]
  chance?: number
  difficulty?: number
  /** The in-game event the source is only there during (Winter Veil). */
  event?: string
  profession?: string
  skillRank?: number
  reagents?: { id: number; count: number }[]
  cost?: ItemCost
  /** For an enchant's quest: the reputation needed to pick it up. */
  reputation?: { faction: number; rank: number }
  via?: 'skinning' | 'pickpocketing' | 'disenchanting'
  /** A quest that must be done first (a craft the quest teaches). */
  quest?: number
  /** The item used to make this (a "Use:" item), which must itself be obtainable. */
  tool?: number
  /** The recipe item that teaches this craft, which must itself be obtainable. */
  recipe?: number
  /** For upgrades: the raid boss whose defeat opens the rank. */
  unlockedBy?: string
  /**
   * Maps whose phase the source waits for without being found there: the raid of the boss that
   * opens an upgrade. Empty when that boss can't be placed, which leaves the source unplaced.
   */
  gateMaps?: number[]
  /**
   * For a quest: the item is handed out on accepting the quest (StartItem), so it is available
   * once the quest can be picked up, without waiting for what the quest asks for.
   */
  given?: boolean
  /**
   * Items needed to use this source: the container an item comes out of. The source is no earlier
   * than the earliest phase of each. (Quest requirements live in QuestInfo.)
   */
  requires?: number[]
}

interface LootRow {
  item: number
  reference: number
  chance: number
  groupId: number
}

const LOOT_MODE_DEFAULT = 1
const GO_TYPE_CHEST = 3
const GO_TYPE_FISHINGHOLE = 25
const MAX_REFERENCE_DEPTH = 8
const MAX_CONTAINER_DEPTH = 4

function num(v: unknown): number {
  return typeof v === 'number' ? v : Number(v ?? 0)
}

async function loadLoot(archive: TableSource, table: string): Promise<Map<number, LootRow[]>> {
  const out = new Map<number, LootRow[]>()
  await archive.readTable(table, (r) => {
    // A row drops only in the loot modes its LootMode bits name; 1 is the default. The others are
    // hard modes and the world bosses' Heroic mode (Setis' "(heroic)" items), which CoAC doesn't open.
    if (r.LootMode !== undefined && r.LootMode !== null && (num(r.LootMode) & LOOT_MODE_DEFAULT) === 0) return
    const entry = num(r.Entry)
    let list = out.get(entry)
    if (!list) out.set(entry, (list = []))
    list.push({
      item: num(r.Item),
      reference: num(r.Reference),
      chance: Math.abs(num(r.Chance)),
      groupId: num(r.GroupId),
    })
  })
  return out
}

interface Spawns {
  /** Template entry -> maps it is spawned on. */
  byEntry: Map<number, Set<number>>
  /** Spawn guid -> map. */
  byGuid: Map<number, number>
}

/**
 * The spawns of a table. The server hides a spawn by setting its spawnMask to 0, which puts it in
 * no difficulty at all: such a row is skipped, so an entry counts as spawned only while one of its
 * spawns is still on.
 */
async function loadSpawns(archive: TableSource, table: string): Promise<Spawns> {
  const byEntry = new Map<number, Set<number>>()
  const byGuid = new Map<number, number>()
  await archive.readTable(table, (r) => {
    if (r.spawnMask != null && num(r.spawnMask) === 0) return
    const id = num(r.id)
    const map = num(r.map)
    let maps = byEntry.get(id)
    if (!maps) byEntry.set(id, (maps = new Set()))
    maps.add(map)
    byGuid.set(num(r.guid), map)
  })
  return { byEntry, byGuid }
}

const ITEM_CLASS_RECIPE = 9
const DEPRECATED = /deprecated/i

/** Crafted quality tiers, in order: an item's description is exactly one of these. */
const UPGRADE_TIERS = ['@Refined@', '@Superior@', '@Masterwork@']
const INVENTORY_TYPE_BODY = 4
const ITEM_CLASS_CONTAINER = 1
const ITEM_CLASS_QUIVER = 11
const ARCLIGHT_SPANNER = 6219
/** Profession upgrade kits: "Thorium Bar Upgrade Kit", "Light Leather Upgrade Kit". */
const UPGRADE_KIT_NAME = /Upgrade Kit$/
/** "Rune of Ascension": what the Guardian of Time charges for Worldforged upgrades. */
const RUNE_OF_ASCENSION = 375250
/** Crafted items the server's upgrade kits refuse: these look-alike families are ambiguous. */
const UNUPGRADABLE_NAMES = new Set([
  'Reforged Blade of Heroes',
  'Rituals of the New Moon',
  'Crafted GUN 1',
  'Crafted Shield 1',
  'Crafted Sword 1',
  'Crafted 1h mace 1',
  'Slender Spellbook',
  'Poison Staff',
])
const SPELL_TRIGGER_ON_USE = 0
/** A recipe's second spell: the craft it teaches. */
const SPELL_TRIGGER_LEARN = 6
const RECIPE_NAME = /^(?:Plans|Pattern|Schematic|Formula|Recipe|Design|Manual|Technique|Book): (.+)$/

const SMART_ACTION_SUMMON_CREATURE = 12
const SMART_ACTION_CALL_TIMED_ACTIONLIST = 80
const SMART_SOURCE_CREATURE = 0
const SMART_SOURCE_GAMEOBJECT = 1
const SMART_SOURCE_TIMED_ACTIONLIST = 9

/** Summons recorded in creature_summon_groups and smart_scripts, as summoned -> summoner edges. */
async function loadSummons(archive: TableSource, creatureSpawns: Spawns, objectSpawns: Spawns): Promise<SummonEdge[]> {
  const edges: SummonEdge[] = []
  if (archive.has('creature_summon_groups')) {
    await archive.readTable('creature_summon_groups', (r) => {
      const entry = num(r.entry)
      const id = num(r.summonerId)
      const type = num(r.summonerType)
      if (type === 0) edges.push({ entry, summoner: { creature: id } })
      else if (type === 1) edges.push({ entry, summoner: { object: id } })
      else if (type === 2) edges.push({ entry, summoner: { map: id } })
    })
  }
  if (!archive.has('smart_scripts')) return edges

  type Owner = SummonEdge['summoner']
  const ownerOf = (sourceType: number, entryOrGuid: number): Owner | undefined => {
    if (sourceType === SMART_SOURCE_CREATURE) {
      if (entryOrGuid > 0) return { creature: entryOrGuid }
      const map = creatureSpawns.byGuid.get(-entryOrGuid)
      return map !== undefined ? { map } : undefined
    }
    if (sourceType === SMART_SOURCE_GAMEOBJECT) {
      if (entryOrGuid > 0) return { object: entryOrGuid }
      const map = objectSpawns.byGuid.get(-entryOrGuid)
      return map !== undefined ? { map } : undefined
    }
    return undefined
  }

  const rows: { sourceType: number; entryOrGuid: number; action: number; param1: number }[] = []
  await archive.readTable('smart_scripts', (r) => {
    const action = num(r.action_type)
    if (action !== SMART_ACTION_SUMMON_CREATURE && action !== SMART_ACTION_CALL_TIMED_ACTIONLIST) return
    rows.push({ sourceType: num(r.source_type), entryOrGuid: num(r.entryorguid), action, param1: num(r.action_param1) })
  })
  // Timed action lists run on behalf of whoever calls them.
  const listOwners = new Map<number, Owner[]>()
  for (const row of rows) {
    if (row.action !== SMART_ACTION_CALL_TIMED_ACTIONLIST) continue
    const owner = ownerOf(row.sourceType, row.entryOrGuid)
    if (!owner) continue
    let list = listOwners.get(row.param1)
    if (!list) listOwners.set(row.param1, (list = []))
    list.push(owner)
  }
  for (const row of rows) {
    if (row.action !== SMART_ACTION_SUMMON_CREATURE || row.param1 <= 0) continue
    const owners =
      row.sourceType === SMART_SOURCE_TIMED_ACTIONLIST
        ? // By convention a creature's action lists are numbered entry * 100 + n.
          (listOwners.get(row.entryOrGuid) ?? [{ creature: Math.floor(row.entryOrGuid / 100) }])
        : [ownerOf(row.sourceType, row.entryOrGuid)].filter((o): o is Owner => o !== undefined)
    for (const summoner of owners) edges.push({ entry: row.param1, summoner })
  }
  return edges
}

/**
 * Each row's chance to drop, in percent, as the server rolls loot: its own chance, or for a
 * grouped row without one, an even share of what the group's other rows leave (a group drops one
 * of its items). Undefined for an ungrouped row without a chance.
 */
function rowChances(rows: LootRow[]): (number | undefined)[] {
  const explicit = new Map<number, number>()
  const shared = new Map<number, number>()
  for (const r of rows) {
    if (r.groupId <= 0) continue
    if (r.chance > 0) explicit.set(r.groupId, (explicit.get(r.groupId) ?? 0) + r.chance)
    else shared.set(r.groupId, (shared.get(r.groupId) ?? 0) + 1)
  }
  return rows.map((r) => {
    if (r.chance > 0) return r.chance
    if (r.groupId <= 0) return undefined
    return Math.max(0, 100 - (explicit.get(r.groupId) ?? 0)) / shared.get(r.groupId)!
  })
}

/**
 * Expands a loot entry into item IDs with their chance to drop, in percent, following references
 * (a reference's items drop at the reference's chance times their own). Undefined where a chance
 * isn't known.
 */
function expandLoot(
  entry: number,
  table: Map<number, LootRow[]>,
  references: Map<number, LootRow[]>,
  out: Map<number, number | undefined>,
  depth = 0,
  seen = new Set<number>(),
  scale: number | undefined = 1,
  pools: ReadonlySet<number> = NO_POOLS,
): void {
  const rows = table.get(entry)
  if (!rows) return
  const chances = rowChances(rows)
  rows.forEach((row, i) => {
    const rowChance = chances[i]
    if (row.reference > 0) {
      if (depth >= MAX_REFERENCE_DEPTH || seen.has(row.reference) || pools.has(row.reference)) return
      seen.add(row.reference)
      const inner = scale !== undefined && rowChance !== undefined ? (scale * rowChance) / 100 : undefined
      expandLoot(row.reference, references, references, out, depth + 1, seen, inner, pools)
      seen.delete(row.reference)
    } else if (row.item > 0) {
      const chance = scale !== undefined && rowChance !== undefined ? Math.round(scale * rowChance * 1000) / 1000 : undefined
      // Keep the highest known chance if the item appears more than once.
      const prev = out.get(row.item)
      if (!out.has(row.item) || (chance !== undefined && (prev === undefined || chance > prev))) {
        out.set(row.item, chance)
      }
    }
  })
}

const NO_POOLS: ReadonlySet<number> = new Set()

/** A reference table with this many items is a random pool, not a boss's loot. */
export const POOL_MIN_ITEMS = 500

/**
 * Reference tables that are random pools: CoAC's "Dungeon Spoils (Heroic)" and "(Mythic)" hold
 * about a thousand dungeon items each, and the Heroic copies of a few bosses (the Stockade's,
 * Obsidian Sentinel, Malor the Zealous) roll one of them per kill. Expanded into the bosses'
 * drops, every item in the pool would read as dropping from all of them (Avenger's Armor from
 * Razorfen Kraul "dropped" in the Stockade, Uldaman and Stratholme). Creatures and objects skip
 * these tables; the pool's own container item (Dungeon Spoils) still lists its contents. The
 * next biggest table a creature references holds under 200 items.
 */
function poolReferences(references: Map<number, LootRow[]>): Set<number> {
  const pools = new Set<number>()
  for (const [entry, rows] of references) {
    if (new Set(rows.filter((r) => r.reference <= 0).map((r) => r.item)).size >= POOL_MIN_ITEMS) pools.add(entry)
  }
  return pools
}

/** Drop chances at or below this, beside a better drop of the same item, are noise. */
const NOISE_DROP_CHANCE = 1

/**
 * Leaves out drops of 1% or less when the item also drops somewhere at more than 1%. Stray loot
 * rows make the Stockades' prisoners "drop" many dungeon bosses' items at 0.01% to 1% (Vice Grips
 * comes from Antu'sul in Zul'Farrak, nowhere else); without this the item reads as a random
 * drop across a dozen zones. Items that only ever drop rarely (world drops) keep every source, and
 * so do items whose better drop is from a creature nowhere in the world (Winterfall Totemic has
 * no spawn on CoAC: the Frostsaber Gloves pattern is a world drop there).
 */
export function pruneNoiseDrops<T extends { type: string; chance?: number; maps: number[] }>(list: T[]): T[] {
  if (!list.some((s) => s.type === 'drop' && (s.chance ?? 0) > NOISE_DROP_CHANCE && s.maps.length > 0)) return list
  return list.filter((s) => s.type !== 'drop' || s.chance === undefined || s.chance > NOISE_DROP_CHANCE)
}

/** What it takes to do a quest: where its givers are, items it needs, and quests before it. */
export interface QuestInfo {
  maps: number[]
  /** The quest's level (QuestLevel); -1 or 0 for quests that scale with the player. */
  level?: number
  /** Items that start the quest (a boss's head): needed to pick it up. */
  starters?: number[]
  /** Items the quest asks for: needed to complete it. */
  requires: number[]
  /**
   * The ones among `requires` that are ordinary items (not quest items or consumables): a raid token,
   * a bar. Scripts and NPCs hand out quest items, so one with no source can still be had; an
   * ordinary item with no source anywhere can't, and neither can the quest.
   */
  loot?: number[]
  /** Quests that must be completed first. */
  prerequisites: number[]
  /** What the quest takes: the items it asks for, with counts, and the money it charges. */
  cost?: ItemCost
  /** The reputation needed to pick it up (quest_template_addon.RequiredMinRep*). */
  reputation?: { faction: number; rank: number }
}

/** Reputation points at the start of each rank, Hated to Exalted (REPUTATION_RANKS order). */
const REPUTATION_THRESHOLDS = [-42000, -6000, -3000, 0, 3000, 9000, 21000, 42000]

/** The rank (REPUTATION_RANKS index) that a reputation value falls in. */
export function reputationRank(value: number): number {
  let rank = 0
  REPUTATION_THRESHOLDS.forEach((start, i) => {
    if (value >= start) rank = i
  })
  return rank
}

export interface CollectedSources {
  sources: Map<number, RawSource[]>
  quests: Map<number, QuestInfo>
  /** What each item upgrades into (Worldforged ranks, crafted quality tiers), lowest rank first. */
  upgrades: Map<number, number[]>
}

/**
 * A source the server data doesn't hold (High-Risk materials the core hands out in code), from
 * config/content.json: gathered from nodes ("object") or dropped by creatures ("drop").
 */
export interface ExtraSource {
  item: number
  type: 'object' | 'drop'
  name: string
  maps?: number[]
  /** The in-game event it's only there during. */
  event?: string
}

export interface CollectOptions {
  /** Creature script name -> instance script, from scriptInstances(). */
  scriptInstance?: Map<string, string>
  /** Maps of creatures the data can't place (bosses summoned mid-encounter), by creature entry. */
  creatureMaps?: Record<string, number[]>
  /** Named vendor lists and the NPCs that open them (from config/content.json). */
  vendorLists?: VendorList[]
  /** reference_loot_template entries to ignore, as if they were empty. */
  excludeReferences?: number[]
  /** Items a vendor doesn't sell on the realm though its list holds them, by vendor entry. */
  excludeVendorItems?: Record<string, number[]>
  /** Spells that create items, with their materials, from Spell.dbc (ClientData.craftSpells). */
  craftSpells?: { spell: number; item: number; skillLine?: number; reagents?: { id: number; count: number }[] }[]
  /** Crafts learned in ways the data doesn't record (config/content.json extraCrafts). */
  extraCrafts?: { spell: number; name: string; maps?: number[] }[]
  /** Sources the data doesn't hold at all (config/content.json extraSources). */
  extraSources?: ExtraSource[]
  /** The spells a spell teaches, for recipes, trainers and quests that teach a craft (ClientData.taughtBy). */
  taughtBy?: (spellId: number) => number[]
  /** Vendor prices from ItemExtendedCost.dbc (ClientData.extendedCostInfo). */
  extendedCost?: (id: number) => ItemCost | undefined
  /** Professions (skill line ID -> name) and highest skill rank for crafted items. */
  crafting?: { skills: Record<string, string>; maxSkillRank: number; maxUpgradeSteps?: number }
  log?: (msg: string) => void
}

export async function collectSources(
  archive: TableSource,
  options: CollectOptions = {},
): Promise<CollectedSources> {
  const log = options.log ?? (() => {})
  const sources = new Map<number, RawSource[]>()
  const quests = new Map<number, QuestInfo>()
  const add = (item: number, src: RawSource) => {
    let list = sources.get(item)
    if (!list) sources.set(item, (list = []))
    list.push(src)
  }

  for (const extra of options.extraSources ?? []) {
    add(extra.item, { type: extra.type, id: 0, name: extra.name, maps: extra.maps ?? [], ...(extra.event && { event: extra.event }) })
  }

  log('Loading loot tables')
  const references = await loadLoot(archive, 'reference_loot_template')
  for (const ref of options.excludeReferences ?? []) references.delete(ref)
  const pools = poolReferences(references)
  if (pools.size) log(`Skipping ${pools.size} random pool tables in creature and object loot: ${[...pools].join(', ')}`)
  const creatureLoot = await loadLoot(archive, 'creature_loot_template')
  const objectLoot = await loadLoot(archive, 'gameobject_loot_template')
  const itemLoot = await loadLoot(archive, 'item_loot_template')
  // Gathering: skinning and pickpocketing creatures, and disenchanting items, give materials.
  const optionalLoot = async (table: string) => (archive.has(table) ? loadLoot(archive, table) : new Map<number, LootRow[]>())
  const skinningLoot = await optionalLoot('skinning_loot_template')
  const pickpocketLoot = await optionalLoot('pickpocketing_loot_template')
  const disenchantLoot = await optionalLoot('disenchant_loot_template')
  const mailLoot = await optionalLoot('mail_loot_template')

  log('Loading spawns')
  const creatureSpawns = await loadSpawns(archive, 'creature')
  const objectSpawns = await loadSpawns(archive, 'gameobject')
  const creatureMaps = creatureSpawns.byEntry
  const objectMaps = objectSpawns.byEntry

  // --- Creatures ---
  log('Resolving creature drops')
  const creatures = await archive.loadTable('creature_template')
  const creatureNames = new Map<number, string>()
  /** Heroic template entry -> base entry and difficulty index. */
  const difficultyOf = new Map<number, { base: number; difficulty: number }>()
  /** Base entry -> the difficulties it has a template for. */
  const withDifficulty = new Map<number, Set<number>>()
  for (const c of creatures) {
    creatureNames.set(num(c.entry), String(c.name ?? ''))
    for (let d = 1; d <= 3; d++) {
      const heroic = num(c[`difficulty_entry_${d}`])
      if (heroic <= 0) continue
      difficultyOf.set(heroic, { base: num(c.entry), difficulty: d })
      let set = withDifficulty.get(num(c.entry))
      if (!set) withDifficulty.set(num(c.entry), (set = new Set()))
      set.add(d)
    }
  }

  // Place creatures that have no spawns (scripted and summoned bosses).
  const creatureScripts = new Map<number, string>()
  for (const c of creatures) {
    const script = String(c.ScriptName ?? '')
    if (script && !creatureMaps.has(num(c.entry))) creatureScripts.set(num(c.entry), script)
  }
  const instanceMap = new Map<string, number>()
  if (archive.has('instance_template')) {
    for (const r of await archive.loadTable('instance_template')) instanceMap.set(String(r.script), num(r.map))
  }
  const inferredMaps = inferCreatureMaps({
    creatureMaps,
    objectMaps,
    creatureScripts,
    scriptInstance: options.scriptInstance ?? new Map(),
    instanceMap,
    summons: await loadSummons(archive, creatureSpawns, objectSpawns),
  })
  // Configured placements fill in what neither spawns nor scripts tell.
  for (const [entry, maps] of Object.entries(options.creatureMaps ?? {})) {
    if (!creatureMaps.has(Number(entry)) && !inferredMaps.has(Number(entry))) inferredMaps.set(Number(entry), new Set(maps))
  }
  log(`Placed ${inferredMaps.size} unspawned creatures by script, summoner or config`)

  const mapsOfCreature = (entry: number): number[] => {
    const base = difficultyOf.get(entry)?.base ?? entry
    return [...(creatureMaps.get(base) ?? inferredMaps.get(base) ?? [])].sort((a, b) => a - b)
  }

  for (const c of creatures) {
    const lootId = num(c.lootid)
    if (lootId <= 0) continue
    const entry = num(c.entry)
    const items = new Map<number, number | undefined>()
    expandLoot(lootId, creatureLoot, references, items, 0, new Set(), 1, pools)
    if (items.size === 0) continue
    const diff = difficultyOf.get(entry)
    const maps = mapsOfCreature(entry)
    const name = diff ? (creatureNames.get(diff.base) ?? String(c.name)) : String(c.name)
    for (const [item, chance] of items) {
      add(item, {
        type: 'drop',
        id: diff?.base ?? entry,
        name,
        maps,
        ...(chance !== undefined && { chance }),
        ...(diff && { difficulty: diff.difficulty }),
      })
    }
  }

  // Skinning and pickpocketing: materials such as leather come from these, not from loot.
  for (const c of creatures) {
    const entry = num(c.entry)
    if (difficultyOf.has(entry)) continue
    for (const [via, lootId, table] of [
      ['skinning', num(c.skinloot), skinningLoot],
      ['pickpocketing', num(c.pickpocketloot), pickpocketLoot],
    ] as const) {
      if (lootId <= 0) continue
      const items = new Map<number, number | undefined>()
      expandLoot(lootId, table, references, items)
      if (items.size === 0) continue
      const maps = mapsOfCreature(entry)
      for (const item of items.keys()) add(item, { type: 'drop', id: entry, name: String(c.name), maps, via })
    }
  }

  // --- Gameobjects ---
  log('Resolving gameobject loot')
  const objects = await archive.loadTable('gameobject_template')
  for (const o of objects) {
    const type = num(o.type)
    if (type !== GO_TYPE_CHEST && type !== GO_TYPE_FISHINGHOLE) continue
    const lootId = num(o.Data1)
    if (lootId <= 0) continue
    const items = new Map<number, number | undefined>()
    expandLoot(lootId, objectLoot, references, items, 0, new Set(), 1, pools)
    const entry = num(o.entry)
    const maps = [...(objectMaps.get(entry) ?? [])].sort((a, b) => a - b)
    for (const [item, chance] of items) {
      add(item, {
        type: 'object',
        id: entry,
        name: String(o.name ?? ''),
        maps,
        ...(chance !== undefined && { chance }),
      })
    }
  }

  // --- Vendors ---
  log('Resolving vendors')
  type VendorRow = { item: number; extendedCost: number }
  const vendorItems = new Map<number, VendorRow[]>()
  await archive.readTable('npc_vendor', (r) => {
    const entry = num(r.entry)
    let list = vendorItems.get(entry)
    if (!list) vendorItems.set(entry, (list = []))
    list.push({ item: num(r.item), extendedCost: num(r.ExtendedCost) })
  })
  const expandVendor = (entry: number, seen = new Set<number>()): VendorRow[] => {
    if (seen.has(entry)) return []
    seen.add(entry)
    // A negative item is a reference to another vendor's list.
    return (vendorItems.get(entry) ?? []).flatMap((row) => (row.item < 0 ? expandVendor(-row.item, seen) : [row]))
  }
  const listFor = (entry: number) =>
    (options.vendorLists ?? []).find((l) => entry >= l.entries[0] && entry <= l.entries[1])
  for (const entry of vendorItems.keys()) {
    // Entries without a creature are vendor lists that scripts open (token exchanges and the
    // like). config/content.json vendorLists names them and says which NPCs open them.
    const list = listFor(entry)
    const maps = list?.npcs
      ? [...new Set(list.npcs.flatMap(mapsOfCreature))].sort((a, b) => a - b)
      : mapsOfCreature(entry)
    const name = list?.name ?? creatureNames.get(entry) ?? ''
    const seenItems = new Set<number>(options.excludeVendorItems?.[entry] ?? [])
    for (const { item, extendedCost } of expandVendor(entry)) {
      if (seenItems.has(item)) continue
      seenItems.add(item)
      // Tokens and marks the price asks for: the item is no earlier than they are obtainable.
      const cost = extendedCost ? options.extendedCost?.(extendedCost) : undefined
      const tokens = cost?.items?.map((i) => i.id) ?? []
      add(item, {
        type: 'vendor',
        id: entry,
        name,
        maps,
        ...(cost && Object.keys(cost).length > 0 && { cost }),
        ...(tokens.length > 0 && { requires: tokens }),
      })
    }
  }

  // --- Quests ---
  log('Resolving quest rewards')
  const questMaps = new Map<number, Set<number>>()
  const addQuestMaps = (quest: number, maps: Iterable<number> | undefined) => {
    if (!maps) return
    let set = questMaps.get(quest)
    if (!set) questMaps.set(quest, (set = new Set()))
    for (const m of maps) set.add(m)
  }
  await archive.readTable('creature_queststarter', (r) =>
    addQuestMaps(num(r.quest), creatureMaps.get(num(r.id))),
  )
  await archive.readTable('gameobject_queststarter', (r) =>
    addQuestMaps(num(r.quest), objectMaps.get(num(r.id))),
  )
  // One pass over item_template for items that start quests (for example a boss's head) and,
  // for crafting, recipes and the names of gear they could make.
  const questStarters = new Map<number, number[]>()
  const recipes: { id: number; name: string; target?: string; skill: number; rank: number; spells: number[] }[] = []
  /** Names of items that hold other items, for container sources. */
  const containerNames = new Map<number, string>()
  const gearByName = new Map<string, number>()
  const disenchantEntries = new Set<number>()
  const useSpells: { item: number; name: string; spell: number }[] = []
  const deprecated = new Set<number>()
  /** Items only some classes can use (a positive AllowableClass): a Ranger's Weapon Crafts. */
  const classItems = new Set<number>()
  const crafting = options.crafting
  /** Item class of every item, to tell quest items (12) and consumables (0) from loot. */
  const itemClass = new Map<number, number>()
  /** Crafted upgrade chains, as the server builds them: items that look the same, by tier. */
  const lookalikes = new Map<string, number[]>()
  const upgradeTier = new Map<number, number>()
  /** Items the server's kits won't upgrade: shirts, bags, quivers, the Arclight Spanner, ambiguous families. */
  const notUpgradable = new Set<number>()
  /** Profession upgrade kits ("Thorium Bar Upgrade Kit"). */
  const upgradeKits = new Set<number>()
  /** Item names, lower case, to match a kit to the material it is named after. */
  const itemNames = new Map<number, string>()
  await archive.readTable('item_template', (r) => {
    itemClass.set(num(r.entry), num(r.class))
    itemNames.set(num(r.entry), String(r.name ?? '').toLowerCase())
    if (UPGRADE_KIT_NAME.test(String(r.name ?? ''))) upgradeKits.add(num(r.entry))
    if (num(r.InventoryType) !== 0) {
      const key = [r.name, r.displayid, r.class, r.subclass, r.InventoryType].join('|')
      let list = lookalikes.get(key)
      if (!list) lookalikes.set(key, (list = []))
      list.push(num(r.entry))
      const tier = UPGRADE_TIERS.indexOf(String(r.description ?? ''))
      if (tier >= 0) upgradeTier.set(num(r.entry), tier)
      if (
        num(r.InventoryType) === INVENTORY_TYPE_BODY ||
        num(r.class) === ITEM_CLASS_CONTAINER ||
        num(r.class) === ITEM_CLASS_QUIVER ||
        num(r.ContainerSlots) > 0 ||
        num(r.entry) === ARCLIGHT_SPANNER ||
        UNUPGRADABLE_NAMES.has(String(r.name ?? ''))
      ) {
        notUpgradable.add(num(r.entry))
      }
    }
    if (num(r.AllowableClass) > 0) classItems.add(num(r.entry))
    const quest = num(r.startquest)
    if (quest > 0) {
      let list = questStarters.get(quest)
      if (!list) questStarters.set(quest, (list = []))
      list.push(num(r.entry))
    }
    const name = String(r.name ?? '')
    // CoAC marks retired items "Deprecated" in their names: they can't be obtained or used.
    if (DEPRECATED.test(name)) {
      deprecated.add(num(r.entry))
      return
    }
    if (itemLoot.has(num(r.entry))) containerNames.set(num(r.entry), name)
    if (num(r.DisenchantID) > 0) disenchantEntries.add(num(r.DisenchantID))
    // "Use:" spells, for items that make other items (a Salt Shaker refining salt).
    for (let i = 1; i <= 5; i++) {
      const spell = num(r[`spellid_${i}`])
      if (spell > 0 && num(r[`spelltrigger_${i}`]) === SPELL_TRIGGER_ON_USE) useSpells.push({ item: num(r.entry), name, spell })
    }
    if (!crafting) return
    // CoAC files some recipes as plain items (class 0): Leyline Research, for Enchant 2H Weapon -
    // Leyline Conduit, and Recipe: Miru Berry Strudel. Only what such an item teaches counts, not the
    // spell it casts: a Salt Shaker needs Leatherworking too, but makes the salt itself.
    const taught =
      num(r.class) !== ITEM_CLASS_RECIPE && options.craftSpells && num(r.RequiredSkill) > 0
        ? [1, 2, 3, 4, 5].flatMap((i) => {
            const spell = num(r[`spellid_${i}`])
            if (spell <= 0) return []
            const trigger = num(r[`spelltrigger_${i}`])
            if (trigger === SPELL_TRIGGER_LEARN) return [spell]
            return trigger === SPELL_TRIGGER_ON_USE ? (options.taughtBy?.(spell) ?? []).filter((id) => id !== spell) : []
          })
        : []
    if (num(r.class) === ITEM_CLASS_RECIPE || taught.length) {
      const skill = num(r.RequiredSkill)
      if (crafting.skills[String(skill)] && num(r.RequiredSkillRank) <= crafting.maxSkillRank) {
        const spells = taught.length ? taught : [1, 2, 3, 4, 5].map((i) => num(r[`spellid_${i}`])).filter((id) => id > 0)
        const target = RECIPE_NAME.exec(name)?.[1]
        recipes.push({ id: num(r.entry), name, target, skill, rank: num(r.RequiredSkillRank), spells })
      }
    } else if (!options.craftSpells && num(r.InventoryType) !== 0) {
      // Several items can share a name (CoAC's upgraded copies); the lowest ID is the base item.
      const prev = gearByName.get(name)
      if (prev === undefined || num(r.entry) < prev) gearByName.set(name, num(r.entry))
    }
  })
  // Prerequisites: quest_template_addon.PrevQuestID (> 0 means it must be completed first), and
  // quests offered automatically on completing another (RewardNextQuest). A quest's own
  // PrevQuestID wins: other quests' RewardNextQuest links to it are only used when it names none
  // (an unused quest pointing at Escape Through Stealth would otherwise hold it back).
  const prerequisites = new Map<number, Set<number>>()
  const offeredAfter = new Map<number, Set<number>>()
  const link = (map: Map<number, Set<number>>, quest: number, prev: number) => {
    if (prev <= 0 || prev === quest) return
    let set = map.get(quest)
    if (!set) map.set(quest, (set = new Set()))
    set.add(prev)
  }
  const addPrerequisite = (quest: number, prev: number) => link(prerequisites, quest, prev)
  const questReputation = new Map<number, { faction: number; rank: number }>()
  /** Quest -> the mail it sends once done. */
  const questMail = new Map<number, number>()
  if (archive.has('quest_template_addon')) {
    await archive.readTable('quest_template_addon', (r) => {
      addPrerequisite(num(r.ID), num(r.PrevQuestID))
      const faction = num(r.RequiredMinRepFaction)
      if (faction > 0) questReputation.set(num(r.ID), { faction, rank: reputationRank(num(r.RequiredMinRepValue)) })
      const mail = num(r.RewardMailTemplateID)
      if (mail > 0) questMail.set(num(r.ID), mail)
    })
  }
  const rewardsByQuest = new Map<number, { name: string; rewards: Set<number> }>()
  const givenByQuest: { item: number; quest: number; name: string }[] = []
  /** Spell -> quests whose reward teaches it. */
  const questsTeaching = new Map<number, { quest: number; name: string }[]>()
  await archive.readTable('quest_template', (q) => {
    const id = num(q.ID)
    link(offeredAfter, num(q.RewardNextQuest), id)
    const requires = new Set<number>()
    for (let i = 1; i <= 6; i++) requires.add(num(q[`RequiredItemId${i}`]))
    // The item the quest hands out on accepting it (a waterskin to fill, a salve to use) is a
    // source of that item, not a requirement: some quests take it back at the end.
    const startItem = num(q.StartItem)
    // An item that starts the quest (a boss's head) isn't handed out by it, even when it is also
    // the quest's StartItem.
    if (startItem > 0 && !questStarters.get(id)?.includes(startItem)) {
      givenByQuest.push({ item: startItem, quest: id, name: String(q.LogTitle ?? '') })
    }
    requires.delete(startItem)
    requires.delete(0)
    // A quest that charges money has a negative RewardMoney.
    const counts = new Map<number, number>()
    for (let i = 1; i <= 6; i++) {
      const item = num(q[`RequiredItemId${i}`])
      if (requires.has(item)) counts.set(item, (counts.get(item) ?? 0) + Math.max(1, num(q[`RequiredItemCount${i}`])))
    }
    const money = -Math.min(0, num(q.RewardMoney))
    const cost: ItemCost = {
      ...(counts.size && { items: [...counts].map(([id, count]) => ({ id, count })) }),
      ...(money > 0 && { money }),
    }
    const starters = questStarters.get(id)
    const level = num(q.QuestLevel)
    const loot = [...requires].filter((i) => {
      const c = itemClass.get(i)
      return c !== undefined && c !== 0 && c !== 12
    })
    quests.set(id, {
      maps: [...(questMaps.get(id) ?? [])].sort((a, b) => a - b),
      ...(level > 0 && { level }),
      ...(starters?.length && { starters }),
      ...(loot.length && { loot }),
      requires: [...requires],
      prerequisites: [],
      ...((cost.items || cost.money) && { cost }),
      ...(questReputation.has(id) && { reputation: questReputation.get(id)! }),
    })
    for (const spell of [num(q.RewardSpell), num(q.RewardDisplaySpell)]) {
      if (spell <= 0) continue
      for (const taught of options.taughtBy?.(spell) ?? [spell]) {
        let list = questsTeaching.get(taught)
        if (!list) questsTeaching.set(taught, (list = []))
        list.push({ quest: id, name: String(q.LogTitle ?? '') })
      }
    }
    const rewards = new Set<number>()
    for (let i = 1; i <= 4; i++) rewards.add(num(q[`RewardItem${i}`]))
    for (let i = 1; i <= 6; i++) rewards.add(num(q[`RewardChoiceItemID${i}`]))
    const mailed = new Map<number, number | undefined>()
    expandLoot(questMail.get(id) ?? 0, mailLoot, references, mailed)
    for (const item of mailed.keys()) rewards.add(item)
    rewards.delete(0)
    if (rewards.size > 0) rewardsByQuest.set(id, { name: String(q.LogTitle ?? ''), rewards })
  })
  for (const [id, info] of quests) info.prerequisites = [...(prerequisites.get(id) ?? offeredAfter.get(id) ?? [])]
  for (const [id, { name, rewards }] of rewardsByQuest) {
    const maps = quests.get(id)!.maps
    for (const item of rewards) add(item, { type: 'quest', id, name, maps })
  }
  for (const { item, quest, name } of givenByQuest) {
    add(item, { type: 'quest', id: quest, name, maps: quests.get(quest)!.maps, given: true })
  }

  // --- Crafting ---
  if (crafting && options.craftSpells) {
    // Exact: Spell.dbc says which spell creates which item. A craft is learnable from a recipe
    // item that teaches its spell, or from a trainer (npc_trainer).
    log('Resolving crafted items from Spell.dbc')
    const recipesBySpell = new Map<number, typeof recipes>()
    // A recipe names the spell it casts, which on CoAC is often a learning spell that teaches the
    // craft (Formula: Enchant Weapon - Crusader casts 113065, which teaches 20034).
    const teaches = (spell: number) => {
      const taught = options.taughtBy?.(spell) ?? []
      return taught.length ? taught : [spell]
    }
    for (const recipe of recipes) {
      for (const spell of new Set(recipe.spells.flatMap(teaches))) {
        let list = recipesBySpell.get(spell)
        if (!list) recipesBySpell.set(spell, (list = []))
        list.push(recipe)
      }
    }
    const trained = new Map<number, { skill: number; rank: number }>()
    if (archive.has('npc_trainer')) {
      await archive.readTable('npc_trainer', (r) => {
        for (const spell of teaches(num(r.SpellID))) trained.set(spell, { skill: num(r.ReqSkillLine), rank: num(r.ReqSkillRank) })
      })
    }
    // The newer trainer table, which CoAC uses for its own recipes (profession upgrade kits).
    if (archive.has('trainer_spell')) {
      await archive.readTable('trainer_spell', (r) => {
        const rank = num(r.ReqSkillRank)
        for (const spell of teaches(num(r.SpellId))) {
          const known = trained.get(spell)
          if (!known || rank < known.rank) trained.set(spell, { skill: num(r.ReqSkillLine), rank })
        }
      })
    }
    let fromRecipes = 0
    let fromTrainers = 0
    let fromClassTrainers = 0
    for (const craft of options.craftSpells) {
      const skillLine = craft.skillLine
      const profession = skillLine ? crafting.skills[String(skillLine)] : undefined
      if (!profession) {
        // A class's own craft, which its class trainer teaches with no profession, making an item
        // only some classes can use (a Ranger's Weapon Crafts, on the Bushcraft skill line). Not
        // the stock classes' (a Warlock's Firestone, for any class): CoAC has none of them.
        const trainer = trained.get(craft.spell)
        if (!trainer || trainer.skill || !classItems.has(craft.item)) continue
        const reagents = craft.reagents ?? []
        add(craft.item, {
          type: 'crafted',
          id: craft.spell,
          name: 'Class trainer',
          maps: [],
          ...(reagents.length > 0 && { reagents, requires: reagents.map((r) => r.id) }),
        })
        fromClassTrainers++
        continue
      }
      // The craft is no earlier than its recipe and every one of its materials.
      const reagents = craft.reagents ?? []
      const materials = reagents.length > 0 ? { reagents } : {}
      for (const recipe of recipesBySpell.get(craft.spell) ?? []) {
        add(craft.item, {
          type: 'crafted',
          id: recipe.id,
          name: recipe.name,
          maps: [],
          recipe: recipe.id,
          requires: [recipe.id, ...reagents.map((r) => r.id)],
          profession,
          skillRank: recipe.rank,
          ...materials,
        })
        fromRecipes++
      }
      const trainer = trained.get(craft.spell)
      if (trainer && trainer.rank <= crafting.maxSkillRank) {
        add(craft.item, {
          type: 'crafted',
          id: craft.spell,
          name: 'Trainer',
          maps: [],
          profession,
          skillRank: trainer.rank,
          ...(reagents.length > 0 && { requires: reagents.map((r) => r.id) }),
          ...materials,
        })
        fromTrainers++
      }
    }
    // Crafts a quest teaches (Smelt Dark Iron, for example): no earlier than the quest.
    let fromQuests = 0
    for (const craft of options.craftSpells) {
      const skillLine = craft.skillLine
      if (!skillLine || !crafting.skills[String(skillLine)]) continue
      const reagents = craft.reagents ?? []
      for (const { quest, name } of questsTeaching.get(craft.spell) ?? []) {
        add(craft.item, {
          type: 'crafted',
          id: quest,
          name: `Quest: ${name}`,
          maps: [],
          quest,
          profession: crafting.skills[String(skillLine)]!,
          ...(reagents.length > 0 && { reagents, requires: reagents.map((r) => r.id) }),
        })
        fromQuests++
      }
    }
    // Crafts learned in ways the data doesn't record, from the config.
    for (const extra of options.extraCrafts ?? []) {
      for (const craft of options.craftSpells.filter((c) => c.spell === extra.spell)) {
        const reagents = craft.reagents ?? []
        add(craft.item, {
          type: 'crafted',
          id: extra.spell,
          name: extra.name,
          maps: extra.maps ?? [],
          ...(craft.skillLine && crafting.skills[String(craft.skillLine)] && { profession: crafting.skills[String(craft.skillLine)]! }),
          ...(reagents.length > 0 && { reagents, requires: reagents.map((r) => r.id) }),
        })
      }
    }
    // Items whose "Use:" makes another item (a Salt Shaker refining salt): need the item itself
    // and any materials.
    // A spell can make several items (refining Wintersteel also makes a Bronze Mark of War), so
    // each of them gets the source.
    const craftsBySpell = new Map<number, (typeof options.craftSpells)[number][]>()
    for (const craft of options.craftSpells) {
      const list = craftsBySpell.get(craft.spell)
      if (list) list.push(craft)
      else craftsBySpell.set(craft.spell, [craft])
    }
    let fromUse = 0
    for (const use of useSpells) {
      for (const craft of craftsBySpell.get(use.spell) ?? []) {
        if (craft.item === use.item) continue
        const reagents = craft.reagents ?? []
        add(craft.item, {
          type: 'crafted',
          id: use.item,
          name: `Use: ${use.name}`,
          maps: [],
          tool: use.item,
          requires: [use.item, ...reagents.map((r) => r.id)],
          ...(reagents.length > 0 && { reagents }),
        })
        fromUse++
      }
    }
    log(
      `Crafted items: ${fromRecipes} from recipes, ${fromTrainers} from trainers, ${fromClassTrainers} from class trainers, ` +
        `${fromQuests} taught by quests, ` +
        `${fromUse} made by using items`,
    )
  } else if (crafting) {
    // Without client data there is no spell -> item link, so recipes are matched to gear by
    // name ("Plans: Lionheart Helm" -> Lionheart Helm). Trainer crafts are missed.
    log('Resolving crafted items from recipe names (no client data)')
    let matched = 0
    for (const recipe of recipes) {
      const item = recipe.target !== undefined ? gearByName.get(recipe.target) : undefined
      if (item === undefined) continue
      add(item, {
        type: 'crafted',
        id: recipe.id,
        name: recipe.name,
        maps: [],
        recipe: recipe.id,
        requires: [recipe.id],
        profession: crafting.skills[String(recipe.skill)]!,
        skillRank: recipe.rank,
      })
      matched++
    }
    log(`Matched ${matched} of ${recipes.length} recipes to gear`)
  }

  // Quest items keep their rare drops: a quest opens with the earliest place its items come from,
  // and that can be a rare one. Pristine Black Diamond drops at under 1% all over level 60 zones and
  // at more in Zul'Gurub, and the quests for Skyfury Helm need one.
  const QUEST_ITEM = 12
  const dropNoise = () => {
    for (const [id, list] of sources) if (itemClass.get(id) !== QUEST_ITEM) sources.set(id, pruneNoiseDrops(list))
  }
  dropNoise()

  // --- Dungeon loot variants ---
  // coa_dungeon_loot_variant names each dungeon item's Heroic and Mythic versions. For most
  // dungeons the server's SQL already writes those into the Heroic and Mythic loot tables. Newer
  // custom dungeons (Vaults of the Inquisition, Road to De Other Side) list only the normal item, and
  // the version comes from this table: His Majesty Darkandle's Signet of Burning Shadows is 298385
  // on Heroic, 298386 on Mythic. A version with no drop of its own drops where the base does, at
  // its difficulty, and the base stops dropping at that difficulty.
  if (archive.has('coa_dungeon_loot_variant')) {
    let count = 0
    await archive.readTable('coa_dungeon_loot_variant', (r) => {
      const base = num(r.base_item)
      const variants = [
        { item: num(r.heroic_item), difficulty: 1 },
        { item: num(r.mythic_item), difficulty: 2 },
      ].filter((v) => v.item > 0 && v.item !== base)
      const baseSources = sources.get(base)
      if (variants.length === 0 || !baseSources) return
      // Only creatures with a template for that difficulty (dungeon mobs and bosses): a world mob
      // that drops the base item has no Heroic.
      const normalDrops = baseSources.filter((s) => s.type === 'drop' && !s.difficulty)
      const swapped = new Set<number>()
      for (const v of variants) {
        if (sources.get(v.item)?.some((s) => s.type === 'drop')) continue
        const drops = normalDrops.filter((s) => withDifficulty.get(s.id)?.has(v.difficulty))
        for (const s of drops) add(v.item, { ...s, difficulty: v.difficulty })
        if (drops.length > 0) {
          swapped.add(v.difficulty)
          count++
        }
      }
      if (swapped.size === 0) return
      sources.set(
        base,
        baseSources.filter((s) => !(s.type === 'drop' && s.difficulty && swapped.has(s.difficulty))),
      )
    })
    log(`Dungeon loot variants: ${count}`)
  }

  // --- Upgrades ---
  const upgrades = new Map<number, number[]>()
  const addUpgrade = (from: number, to: number) => {
    let list = upgrades.get(from)
    if (!list) upgrades.set(from, (list = []))
    if (!list.includes(to)) list.push(to)
  }
  // Worldforged: the Guardian of Time trades an item and Runes of Ascension for its next rank. He
  // stands in Stormwind and Orgrimmar like a vendor, so that's where a rank comes from. A rank past
  // the first opens once a raid's last boss is dead (Hakkar for the item level 64 epics), so it
  // waits for that raid's phase without being found there.
  // A pickup holds one rank. Where the server's loot has a rank and its next one in the same object
  // (Vial of Dread Water: the 60 was added and the 64 left behind), the pickup is the lower one's.
  if (archive.has('worldforged_upgrade')) {
    const creatureName = new Map(creatures.map((c) => [num(c.entry), String(c.name ?? '')]))
    const guardianMaps = [
      ...new Set(creatures.filter((c) => c.name === 'Guardian of Time').flatMap((c) => mapsOfCreature(num(c.entry)))),
    ].sort((a, b) => a - b)
    let count = 0
    await archive.readTable('worldforged_upgrade', (r) => {
      const base = num(r.base_item)
      const target = num(r.target_item)
      const unlock = num(r.unlock_creature)
      const cost = num(r.cost)
      const pickups = new Set(sources.get(base)?.filter((s) => s.type === 'object').map((s) => s.id))
      const targetSources = sources.get(target)
      if (targetSources?.some((s) => s.type === 'object' && pickups.has(s.id))) {
        sources.set(target, targetSources.filter((s) => !(s.type === 'object' && pickups.has(s.id))))
      }
      add(target, {
        type: 'upgrade',
        id: base,
        name: 'Guardian of Time',
        maps: guardianMaps,
        ...(unlock && { gateMaps: mapsOfCreature(unlock) }),
        ...(cost > 0 && { cost: { items: [{ id: RUNE_OF_ASCENSION, count: cost }] } }),
        requires: cost > 0 ? [base, RUNE_OF_ASCENSION] : [base],
        ...(unlock && { unlockedBy: creatureName.get(unlock) ?? `creature ${unlock}` }),
      })
      addUpgrade(base, target)
      count++
    })
    log(`Worldforged upgrades: ${count}`)
  }
  // Crafted: a profession upgrade kit raises a crafted item a quality tier (Refined, Superior,
  // Masterwork), up to the server's limit. Chains link the one crafted base of a look to its
  // tiers, and are left out when the look is ambiguous (two bases, or two items of one tier).
  if (crafting) {
    const maxSteps = crafting.maxUpgradeSteps ?? 2
    // The kit for a crafted item: a kit of the same profession that can be made, named after one of
    // the item's materials ("Thorium Bar Upgrade Kit" for a Thorium Bar recipe). Failing that, the
    // kit whose own recipe shares the most materials with the item's.
    const craftsOf = new Map<number, NonNullable<typeof options.craftSpells>>()
    for (const craft of options.craftSpells ?? []) {
      let list = craftsOf.get(craft.item)
      if (!list) craftsOf.set(craft.item, (list = []))
      list.push(craft)
    }
    const kitCrafts = [...upgradeKits].flatMap((k) => craftsOf.get(k) ?? [])
    const kitFor = (item: number): number | undefined => {
      let best: { kit: number; named: boolean; shared: number } | undefined
      for (const craft of craftsOf.get(item) ?? []) {
        const materials = new Set((craft.reagents ?? []).map((r) => r.id))
        const materialNames = new Set([...materials].map((id) => itemNames.get(id)))
        for (const k of kitCrafts) {
          if (k.skillLine !== craft.skillLine) continue
          const named = materialNames.has(itemNames.get(k.item)?.replace(/ upgrade kit$/, ''))
          const shared = (k.reagents ?? []).filter((r) => materials.has(r.id)).length
          if (!named && shared === 0) continue
          if (!best || (named && !best.named) || (named === best.named && shared > best.shared)) {
            best = { kit: k.item, named, shared }
          }
        }
      }
      return best?.kit
    }
    let count = 0
    for (const entries of lookalikes.values()) {
      const tiers = entries.filter((e) => upgradeTier.has(e))
      if (tiers.length === 0) continue
      const bases = entries.filter(
        (e) => !upgradeTier.has(e) && sources.get(e)?.some((s) => s.type === 'crafted') && !notUpgradable.has(e),
      )
      if (bases.length !== 1) continue
      const chain = tiers.sort((a, b) => upgradeTier.get(a)! - upgradeTier.get(b)!)
      if (new Set(chain.map((e) => upgradeTier.get(e))).size !== chain.length) continue
      const base = bases[0]!
      const kit = kitFor(base)
      // No kit matches the item's materials (Engineering goggles, Dark Iron gear): the data doesn't
      // say how it's upgraded, so its ranks are left out rather than shown without a cost.
      if (kit === undefined) continue
      // Each rank is made the way its base is, then raised with kits: it also carries the base's
      // crafted sources, so it lists as Crafted with the base's profession, its materials, and one
      // kit per tier.
      const baseCrafts = (sources.get(base) ?? []).filter((s) => s.type === 'crafted')
      let previous = base
      for (const entry of chain) {
        const tier = upgradeTier.get(entry)!
        if (tier + 1 > maxSteps) break
        add(entry, {
          type: 'upgrade',
          id: previous,
          name: `${UPGRADE_TIERS[tier]!.replaceAll('@', '')} upgrade kit`,
          maps: [],
          // The kit gates the rank: with no kit to be had (the Elementium kits need a material
          // nothing drops yet), the rank can't be made.
          requires: [previous, kit],
        })
        for (const craft of baseCrafts) {
          const kits = { id: kit, count: tier + 1 }
          add(entry, {
            ...craft,
            reagents: [...(craft.reagents ?? []), kits],
            requires: [...(craft.requires ?? []), kit],
          })
        }
        addUpgrade(previous, entry)
        previous = entry
        count++
      }
    }
    log(`Crafted upgrades (up to ${maxSteps} kit steps): ${count}`)
  }

  // --- Disenchanting ---
  // Enchanting materials come from disenchanting gear. Gear to disenchant is always at hand, so
  // these sources count as available from the start.
  for (const entry of disenchantEntries) {
    const items = new Map<number, number | undefined>()
    expandLoot(entry, disenchantLoot, references, items)
    for (const item of items.keys()) add(item, { type: 'container', id: entry, name: 'Disenchanting', maps: [], via: 'disenchanting' })
  }

  // --- Containers ---
  // Items inside containers inherit the maps of every source of the container, and its difficulty
  // or event when it only comes from one (Hakkar's Heroic cache is its own item). Repeat a few times
  // so nested containers (a box inside a bag) resolve.
  log('Resolving containers')
  const done = new Set<string>()
  for (let pass = 0; pass < MAX_CONTAINER_DEPTH; pass++) {
    let added = 0
    for (const [container] of itemLoot) {
      const containerSources = sources.get(container)
      if (!containerSources) continue
      const maps = [...new Set(containerSources.flatMap((s) => s.maps))].sort((a, b) => a - b)
      const items = new Map<number, number | undefined>()
      expandLoot(container, itemLoot, references, items)
      for (const [item, chance] of items) {
        const key = `${container}:${item}`
        if (done.has(key)) continue
        done.add(key)
        add(item, {
          type: 'container',
          id: container,
          name: containerNames.get(container) ?? '',
          maps,
          ...sharedByAll(containerSources),
          ...(chance !== undefined && { chance }),
          requires: [container],
        })
        added++
      }
    }
    if (added === 0) break
  }

  dropNoise()
  // Retired items have no real source, whatever the tables still say.
  for (const id of deprecated) sources.delete(id)
  return { sources, quests, upgrades }
}

/** The difficulty and the event all of these sources have, where they have the same one. */
function sharedByAll(sources: RawSource[]): { difficulty?: number; event?: string } {
  const { difficulty, event } = sources[0] ?? {}
  return {
    ...(difficulty && sources.every((s) => s.difficulty === difficulty) && { difficulty }),
    ...(event && sources.every((s) => s.event === event) && { event }),
  }
}

/**
 * Collapses sources for output. Sources of one type beyond `limit` (typical for world drops and
 * items sold by many vendors) become a single entry with a count and the union of their maps, and
 * their difficulty or event when they all share one (a raid set piece several Heroic bosses drop).
 */
export function collapseSources(raw: RawSource[], limit = 5): ItemSource[] {
  const byType = new Map<SourceType, RawSource[]>()
  for (const s of raw) {
    let list = byType.get(s.type)
    if (!list) byType.set(s.type, (list = []))
    list.push(s)
  }
  const out: ItemSource[] = []
  for (const [type, list] of byType) {
    // The same entity can appear twice (two loot rows); keep one per id and difficulty.
    const unique = new Map<string, RawSource>()
    for (const s of list) unique.set(`${s.id}:${s.difficulty ?? 0}:${s.via ?? ''}`, s)
    const deduped = [...unique.values()]
    if (deduped.length <= limit) {
      for (const { requires: _requires, quest: _quest, tool: _tool, recipe: _recipe, given: _given, gateMaps: _gateMaps, ...s } of deduped) {
        out.push(s)
      }
    } else {
      const maps = [...new Set(deduped.flatMap((s) => s.maps))].sort((a, b) => a - b)
      // Keep a price when every collapsed source charges the same (vendors in several cities).
      const costs = new Set(deduped.map((s) => JSON.stringify(s.cost ?? null)))
      const cost = costs.size === 1 ? deduped[0]!.cost : undefined
      out.push({ type, maps, count: deduped.length, ...sharedByAll(deduped), ...(cost && { cost }) })
    }
  }
  return out
}

