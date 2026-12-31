import { describe, expect, it } from 'vitest'
import type { Row, TableSource } from './dumpArchive.ts'
import { createPhaseResolver } from './phases.ts'
import { collapseSources, collectSources, type RawSource } from './sources.ts'

const drop = (id: number, maps: number[]): RawSource => ({ type: 'drop', id, name: `c${id}`, maps })

describe('collapseSources', () => {
  it('keeps few sources as they are, deduplicated', () => {
    expect(collapseSources([drop(1, [0]), drop(1, [0]), drop(2, [1])])).toEqual([drop(1, [0]), drop(2, [1])])
  })

  it('collapses many sources of one type into a count with the union of maps', () => {
    const many = [1, 2, 3, 4, 5, 6].map((id) => drop(id, [id % 2]))
    const vendor: RawSource = { type: 'vendor', id: 9, name: 'v', maps: [0] }
    expect(collapseSources([...many, vendor])).toEqual([
      { type: 'drop', maps: [0, 1], count: 6 },
      vendor,
    ])
  })

  it('keeps the difficulty of collapsed drops that all share it', () => {
    const on = (difficulty: number | undefined) => (id: number) => ({ ...drop(id, [309]), ...(difficulty && { difficulty }) })
    const ids = [1, 2, 3, 4, 5, 6]
    expect(collapseSources(ids.map(on(1)))).toEqual([{ type: 'drop', maps: [309], count: 6, difficulty: 1 }])
    expect(collapseSources([...ids.map(on(1)), on(2)(7)])).toEqual([{ type: 'drop', maps: [309], count: 7 }])
    expect(collapseSources([...ids.map(on(1)), on(undefined)(7)])).toEqual([{ type: 'drop', maps: [309], count: 7 }])
  })
})


function tables(data: Record<string, Row[]>): TableSource {
  return {
    has: (t) => t in data,
    readTable: async (t, onRow) => {
      const rows = data[t] ?? []
      rows.forEach(onRow)
      return { columns: Object.keys(rows[0] ?? {}), rows: rows.length }
    },
    loadTable: async (t) => data[t] ?? [],
    close: () => {},
  }
}

describe('collectSources', () => {
  it("gives what's in a boss's cache the difficulty the cache drops on", async () => {
    const loot = { Reference: 0, Chance: 100, GroupId: 0 }
    const archive = tables({
      creature_template: [
        { entry: 14834, name: 'Hakkar', lootid: 14834, difficulty_entry_1: 114834 },
        { entry: 114834, name: 'Hakkar (1)', lootid: 114834 },
      ],
      creature: [{ guid: 1, id: 14834, map: 309 }],
      creature_loot_template: [
        { Entry: 14834, Item: 10, ...loot },
        { Entry: 114834, Item: 11, ...loot },
      ],
      item_loot_template: [
        { Entry: 10, Item: 20, ...loot },
        { Entry: 11, Item: 21, ...loot },
      ],
    })
    const { sources } = await collectSources(archive, { log: () => {} })
    expect(sources.get(20)).toMatchObject([{ type: 'container', id: 10, maps: [309] }])
    expect(sources.get(20)![0]).not.toHaveProperty('difficulty')
    expect(sources.get(21)).toMatchObject([{ type: 'container', id: 11, maps: [309], difficulty: 1 }])
  })

  it('gives every item a "Use:" spell makes its source, not just the last', async () => {
    // Refining Wintersteel also makes a Bronze Mark of War.
    const archive = tables({
      item_template: [
        { entry: 1, name: 'Frostmaul Heart', class: 7, InventoryType: 0, spellid_1: 900, spelltrigger_1: 0 },
        { entry: 2, name: 'Wintersteel', class: 7, InventoryType: 0 },
        { entry: 3, name: 'Bronze Mark of War', class: 7, InventoryType: 0 },
      ],
    })
    const { sources } = await collectSources(archive, {
      log: () => {},
      crafting: { skills: { '164': 'Blacksmithing' }, maxSkillRank: 300 },
      craftSpells: [
        { spell: 900, item: 2 },
        { spell: 900, item: 3 },
      ],
    })
    for (const item of [2, 3]) {
      expect(sources.get(item)).toEqual([
        { type: 'crafted', id: 1, name: 'Use: Frostmaul Heart', maps: [], tool: 1, requires: [1] },
      ])
    }
  })

  it('reads the recipes filed as plain items, but not tools that need a profession', async () => {
    const archive = tables({
      item_template: [
        // Leyline Research casts a spell that teaches the enchant (355107); the other names its craft.
        { entry: 354312, name: 'Leyline Research', class: 0, InventoryType: 0, RequiredSkill: 333, RequiredSkillRank: 290, spellid_1: 113224, spelltrigger_1: 0 },
        { entry: 354286, name: 'Recipe: Miru Berry Strudel', class: 0, InventoryType: 0, RequiredSkill: 185, RequiredSkillRank: 275, spellid_1: 483, spelltrigger_1: 0, spellid_2: 355065, spelltrigger_2: 6 },
        { entry: 15846, name: 'Salt Shaker', class: 7, InventoryType: 0, RequiredSkill: 165, RequiredSkillRank: 250, spellid_1: 19566, spelltrigger_1: 0 },
        { entry: 50, name: 'Miru Berry Strudel', class: 0, InventoryType: 0 },
        { entry: 15409, name: 'Refined Deeprock Salt', class: 7, InventoryType: 0 },
      ],
    })
    const { sources } = await collectSources(archive, {
      log: () => {},
      crafting: { skills: { '333': 'Enchanting', '185': 'Cooking', '165': 'Leatherworking' }, maxSkillRank: 300 },
      craftSpells: [
        { spell: 355107, item: -355107, skillLine: 333 },
        { spell: 355065, item: 50, skillLine: 185 },
        { spell: 19566, item: 15409, skillLine: 165 },
      ],
      taughtBy: (spell) => (spell === 113224 ? [113224, 355107] : [spell]),
      // Where the recipes themselves come from.
      extraSources: [354312, 354286, 15846].map((item) => ({ item, type: 'object' as const, name: 'Ancient Formula', maps: [0] })),
    })
    expect(sources.get(-355107)).toEqual([
      { type: 'crafted', id: 354312, name: 'Leyline Research', maps: [], recipe: 354312, requires: [354312], profession: 'Enchanting', skillRank: 290 },
    ])
    expect(sources.get(50)).toMatchObject([{ type: 'crafted', id: 354286, profession: 'Cooking', skillRank: 275 }])
    expect(sources.get(15409)).toMatchObject([{ type: 'crafted', name: 'Use: Salt Shaker' }])
  })

  it("credits a class's own craft to its class trainer, not a craft any class can use", async () => {
    // A Ranger's Burning Toxin, on the Bushcraft skill line; a stock Warlock's Firestone, for anyone.
    const archive = tables({
      item_template: [
        { entry: 1041702, name: 'Burning Toxin', class: 7, InventoryType: 0, AllowableClass: 1048576 },
        { entry: 1254, name: 'Lesser Firestone', class: 0, InventoryType: 0, AllowableClass: -1 },
      ],
      trainer_spell: [
        { TrainerId: 1, SpellId: 808027, ReqSkillLine: 0, ReqSkillRank: 0 },
        { TrainerId: 2, SpellId: 6366, ReqSkillLine: 0, ReqSkillRank: 0 },
      ],
    })
    const { sources } = await collectSources(archive, {
      log: () => {},
      crafting: { skills: { '164': 'Blacksmithing' }, maxSkillRank: 300 },
      craftSpells: [
        { spell: 808027, item: 1041702, skillLine: 2050, reagents: [{ id: 2000155, count: 1 }] },
        { spell: 6366, item: 1254 },
      ],
    })
    expect(sources.get(1041702)).toEqual([
      { type: 'crafted', id: 808027, name: 'Class trainer', maps: [], reagents: [{ id: 2000155, count: 1 }], requires: [2000155] },
    ])
    expect(sources.get(1254)).toBeUndefined()
  })

  it('skips spawns the server has switched off, unless another is still on', async () => {
    const pickup = (entry: number, name: string) => ({ entry, name, type: 3, Data1: entry })
    const loot = (Entry: number, Item: number) => ({ Entry, Item, Chance: 100, Reference: 0, GroupId: 0 })
    const archive = tables({
      gameobject_template: [pickup(1, 'Hidden Lantern'), pickup(2, 'Old Barrel'), pickup(3, 'Moved Crate')],
      gameobject_loot_template: [loot(1, 10), loot(2, 20), loot(3, 30)],
      gameobject: [
        { guid: 1, id: 1, map: 1, spawnMask: 0 },
        { guid: 2, id: 2, map: 0, spawnMask: 0 },
        { guid: 3, id: 2, map: 0, spawnMask: 1 },
        // The copy on map 1 was hidden: only map 0 is left.
        { guid: 4, id: 3, map: 1, spawnMask: 0 },
        { guid: 5, id: 3, map: 0, spawnMask: 1 },
      ],
    })
    const { sources, quests } = await collectSources(archive, { log: () => {} })
    expect(sources.get(10)?.[0]?.maps).toEqual([])
    expect(sources.get(20)?.[0]?.maps).toEqual([0])
    expect(sources.get(30)?.[0]?.maps).toEqual([0])
    // With no spawn left the item can't be placed, so it drops out of the data.
    const { itemPhase } = createPhaseResolver(sources, quests, () => 0, { firstPhase: 0 })
    expect(itemPhase(10)).toBe(Infinity)
    expect(itemPhase(20)).toBe(0)
  })

  it('takes sources the data lacks from the config', async () => {
    const { sources } = await collectSources(tables({}), {
      log: () => {},
      extraSources: [{ item: 5, type: 'object', name: 'Mining in High-Risk zones', maps: [0, 1] }],
    })
    expect(sources.get(5)).toEqual([{ type: 'object', id: 0, name: 'Mining in High-Risk zones', maps: [0, 1] }])
  })

  it('gives what is in a container a script hands out its place and event', async () => {
    // Greench's Returned Present: the boss's script gives it, only during Winter Veil.
    const loot = { Reference: 0, Chance: 20, GroupId: 0, MinCount: 1, MaxCount: 1 }
    const archive = tables({
      item_loot_template: [
        { ...loot, Entry: 9426001, Item: 9580112 },
        { ...loot, Entry: 9426001, Item: 1, Reference: 9426000 },
      ],
      reference_loot_template: [{ ...loot, Entry: 9426000, Item: 30 }],
    })
    const present = { item: 9426001, type: 'drop' as const, name: 'The Abominable Greench', maps: [1], event: 'Winter Veil' }
    const { sources } = await collectSources(archive, { log: () => {}, extraSources: [present], excludeReferences: [9426000] })
    expect(sources.get(9580112)).toMatchObject([{ type: 'container', id: 9426001, maps: [1], event: 'Winter Veil' }])
    // The present also gives random Mythic dungeon epics, which are listed by their dungeons.
    expect(sources.has(30)).toBe(false)
  })

  it("drops the items a vendor's list holds that the config says it doesn't sell", async () => {
    // Lhara's list holds Knothide Leather, an Outland material, beside her classic stock.
    const archive = tables({
      npc_vendor: [
        { entry: 14846, item: 4304, ExtendedCost: 0 },
        { entry: 14846, item: 21887, ExtendedCost: 0 },
        { entry: 99, item: 21887, ExtendedCost: 0 },
      ],
    })
    const { sources } = await collectSources(archive, { log: () => {}, excludeVendorItems: { '14846': [21887] } })
    expect(sources.get(4304)?.map((s) => s.id)).toEqual([14846])
    expect(sources.get(21887)?.map((s) => s.id)).toEqual([99])
  })
})
