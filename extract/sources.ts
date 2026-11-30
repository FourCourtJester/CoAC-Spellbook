import type { ItemSource, SourceType } from '../../src/data/schema.ts'
import type { TableSource } from './dumpArchive.ts'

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
  /**
   * Items needed to use this source: a quest's required items and the items that start it, or the
   * container an item comes out of. The source is no earlier than the earliest phase of each.
   */
  requires?: number[]
}

interface LootRow {
  item: number
  reference: number
  chance: number
  groupId: number
}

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

async function loadSpawnMaps(archive: TableSource, table: string): Promise<Map<number, Set<number>>> {
  const out = new Map<number, Set<number>>()
  await archive.readTable(table, (r) => {
    const id = num(r.id)
    let maps = out.get(id)
    if (!maps) out.set(id, (maps = new Set()))
    maps.add(num(r.map))
  })
  return out
}

/** Expands a loot entry into item IDs, following references. Chance is kept only for direct, ungrouped rows. */
function expandLoot(
  entry: number,
  table: Map<number, LootRow[]>,
  references: Map<number, LootRow[]>,
  out: Map<number, number | undefined>,
  depth = 0,
  seen = new Set<number>(),
): void {
  const rows = table.get(entry)
  if (!rows) return
  for (const row of rows) {
    if (row.reference > 0) {
      if (depth >= MAX_REFERENCE_DEPTH || seen.has(row.reference)) continue
      seen.add(row.reference)
      expandLoot(row.reference, references, references, out, depth + 1, seen)
      seen.delete(row.reference)
    } else if (row.item > 0) {
      const chance = depth === 0 && row.groupId === 0 && row.chance > 0 ? row.chance : undefined
      // Keep the highest known chance if the item appears more than once.
      const prev = out.get(row.item)
      if (!out.has(row.item) || (chance !== undefined && (prev === undefined || chance > prev))) {
        out.set(row.item, chance)
      }
    }
  }
}

export async function collectSources(
  archive: TableSource,
  log: (msg: string) => void = () => {},
): Promise<Map<number, RawSource[]>> {
  const sources = new Map<number, RawSource[]>()
  const add = (item: number, src: RawSource) => {
    let list = sources.get(item)
    if (!list) sources.set(item, (list = []))
    list.push(src)
  }

  log('Loading loot tables')
  const references = await loadLoot(archive, 'reference_loot_template')
  const creatureLoot = await loadLoot(archive, 'creature_loot_template')
  const objectLoot = await loadLoot(archive, 'gameobject_loot_template')
  const itemLoot = await loadLoot(archive, 'item_loot_template')

  log('Loading spawns')
  const creatureMaps = await loadSpawnMaps(archive, 'creature')
  const objectMaps = await loadSpawnMaps(archive, 'gameobject')

  // --- Creatures ---
  log('Resolving creature drops')
  const creatures = await archive.loadTable('creature_template')
  const creatureNames = new Map<number, string>()
  /** Heroic template entry -> base entry and difficulty index. */
  const difficultyOf = new Map<number, { base: number; difficulty: number }>()
  for (const c of creatures) {
    creatureNames.set(num(c.entry), String(c.name ?? ''))
    for (let d = 1; d <= 3; d++) {
      const heroic = num(c[`difficulty_entry_${d}`])
      if (heroic > 0) difficultyOf.set(heroic, { base: num(c.entry), difficulty: d })
    }
  }
  const mapsOfCreature = (entry: number): number[] => {
    const base = difficultyOf.get(entry)?.base ?? entry
    return [...(creatureMaps.get(base) ?? [])].sort((a, b) => a - b)
  }

  for (const c of creatures) {
    const lootId = num(c.lootid)
    if (lootId <= 0) continue
    const entry = num(c.entry)
    const items = new Map<number, number | undefined>()
    expandLoot(lootId, creatureLoot, references, items)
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

  // --- Gameobjects ---
  log('Resolving gameobject loot')
  const objects = await archive.loadTable('gameobject_template')
  for (const o of objects) {
    const type = num(o.type)
    if (type !== GO_TYPE_CHEST && type !== GO_TYPE_FISHINGHOLE) continue
    const lootId = num(o.Data1)
    if (lootId <= 0) continue
    const items = new Map<number, number | undefined>()
    expandLoot(lootId, objectLoot, references, items)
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
  const vendorItems = new Map<number, number[]>()
  await archive.readTable('npc_vendor', (r) => {
    const entry = num(r.entry)
    let list = vendorItems.get(entry)
    if (!list) vendorItems.set(entry, (list = []))
    list.push(num(r.item))
  })
  const expandVendor = (entry: number, seen = new Set<number>()): number[] => {
    if (seen.has(entry)) return []
    seen.add(entry)
    // A negative item is a reference to another vendor's list.
    return (vendorItems.get(entry) ?? []).flatMap((i) => (i < 0 ? expandVendor(-i, seen) : [i]))
  }
  for (const entry of vendorItems.keys()) {
    const maps = mapsOfCreature(entry)
    // Skip pure vendor templates that are never spawned and only referenced.
    if (maps.length === 0 && !creatureNames.has(entry)) continue
    for (const item of new Set(expandVendor(entry))) {
      add(item, { type: 'vendor', id: entry, name: creatureNames.get(entry) ?? '', maps })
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
  // Items that start a quest when used (for example a boss's head).
  const questStarters = new Map<number, number[]>()
  await archive.readTable('item_template', (r) => {
    const quest = num(r.startquest)
    if (quest > 0) {
      let list = questStarters.get(quest)
      if (!list) questStarters.set(quest, (list = []))
      list.push(num(r.entry))
    }
  })
  await archive.readTable('quest_template', (q) => {
    const id = num(q.ID)
    const maps = [...(questMaps.get(id) ?? [])].sort((a, b) => a - b)
    const rewards = new Set<number>()
    for (let i = 1; i <= 4; i++) rewards.add(num(q[`RewardItem${i}`]))
    for (let i = 1; i <= 6; i++) rewards.add(num(q[`RewardChoiceItemID${i}`]))
    rewards.delete(0)
    if (rewards.size === 0) return
    const requires = new Set<number>(questStarters.get(id) ?? [])
    for (let i = 1; i <= 6; i++) requires.add(num(q[`RequiredItemId${i}`]))
    requires.delete(0)
    for (const item of rewards) {
      add(item, {
        type: 'quest',
        id,
        name: String(q.LogTitle ?? ''),
        maps,
        ...(requires.size > 0 && { requires: [...requires] }),
      })
    }
  })

  // --- Containers ---
  // Items inside containers inherit the maps of every source of the container. Repeat a few times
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
          name: '',
          maps,
          ...(chance !== undefined && { chance }),
          requires: [container],
        })
        added++
      }
    }
    if (added === 0) break
  }

  return sources
}

/**
 * Collapses sources for output. Sources of one type beyond `limit` (typical for world drops and
 * items sold by many vendors) become a single entry with a count and the union of their maps.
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
    for (const s of list) unique.set(`${s.id}:${s.difficulty ?? 0}`, s)
    const deduped = [...unique.values()]
    if (deduped.length <= limit) {
      for (const { requires: _requires, ...s } of deduped) out.push(s)
    } else {
      const maps = [...new Set(deduped.flatMap((s) => s.maps))].sort((a, b) => a - b)
      out.push({ type, maps, count: deduped.length })
    }
  }
  return out
}

