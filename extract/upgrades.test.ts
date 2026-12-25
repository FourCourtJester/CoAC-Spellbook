import { describe, expect, it } from 'vitest'
import type { Row, TableSource } from './dumpArchive.ts'
import { createPhaseResolver } from './phases.ts'
import { collectSources } from './sources.ts'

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

const gear = (entry: number, name: string, description = '', extra: Row = {}): Row => ({
  entry,
  name,
  description,
  displayid: 1,
  class: 4,
  subclass: 2,
  InventoryType: 1,
  ...extra,
})
const mapPhase = (map: number) => (map === 309 ? 3 : 0)

describe('Worldforged upgrades', () => {
  it('gives each rank an upgrade source, waiting for the boss that opens it', async () => {
    const archive = tables({
      item_template: [gear(100, 'Shadow Cowl'), gear(200, 'Shadow Cowl'), gear(300, 'Shadow Cowl'), gear(375250, 'Rune of Ascension', '', { InventoryType: 0 })],
      creature_template: [
        { entry: 14834, name: 'Hakkar' },
        { entry: 9780012, name: 'Guardian of Time' },
      ],
      creature: [
        { guid: 1, id: 14834, map: 309 },
        { guid: 2, id: 9780012, map: 0 },
        { guid: 3, id: 9780012, map: 1 },
      ],
      gameobject_template: [{ entry: 9, name: 'Shadow Cowl', type: 3, Data1: 9 }],
      gameobject: [{ guid: 1, id: 9, map: 0 }],
      gameobject_loot_template: [{ Entry: 9, Item: 100, Chance: 100, Reference: 0, GroupId: 0 }],
      worldforged_upgrade: [
        { base_item: 100, target_item: 200, cost: 5000, unlock_creature: 0 },
        { base_item: 200, target_item: 300, cost: 8000, unlock_creature: 14834 },
      ],
    })
    const { sources, quests, upgrades } = await collectSources(archive, { log: () => {} })
    expect(sources.get(200)).toEqual([
      {
        type: 'upgrade',
        id: 100,
        name: 'Guardian of Time',
        maps: [0, 1],
        cost: { items: [{ id: 375250, count: 5000 }] },
        requires: [100, 375250],
      },
    ])
    // Sold in the capitals, opened in Zul'Gurub.
    expect(sources.get(300)?.[0]).toMatchObject({ maps: [0, 1], gateMaps: [309], unlockedBy: 'Hakkar' })
    expect(upgrades.get(100)).toEqual([200])
    // The Rune of Ascension needs a source for the trade to count: give it one.
    sources.set(375250, [{ type: 'drop', id: 1, name: 'Mob', maps: [0] }])
    const { itemPhase } = createPhaseResolver(sources, quests, mapPhase, { firstPhase: 0 })
    expect(itemPhase(200)).toBe(0)
    expect(itemPhase(300)).toBe(3)
    // A rank opened by a boss that can't be placed can't be placed either.
    sources.set(400, [{ type: 'upgrade', id: 300, name: 'Guardian of Time', maps: [0, 1], gateMaps: [], requires: [300] }])
    expect(createPhaseResolver(sources, quests, mapPhase, { firstPhase: 0 }).itemPhase(400)).toBe(Infinity)
  })

  it('counts a pickup only for the lower rank when its loot has the next one too', async () => {
    const loot = (Entry: number, Item: number) => ({ Entry, Item, Chance: 100, Reference: 0, GroupId: 0 })
    const archive = tables({
      item_template: [gear(200, 'Vial of Dread Water'), gear(300, 'Vial of Dread Water')],
      creature_template: [
        { entry: 14834, name: 'Hakkar' },
        { entry: 9780012, name: 'Guardian of Time' },
      ],
      creature: [
        { guid: 1, id: 14834, map: 309 },
        { guid: 2, id: 9780012, map: 0 },
      ],
      gameobject_template: [
        { entry: 9, name: 'Vial of Dread Water', type: 3, Data1: 9 },
        { entry: 10, name: 'Old Chest', type: 3, Data1: 10 },
      ],
      gameobject: [
        { guid: 1, id: 9, map: 0 },
        { guid: 2, id: 10, map: 1 },
      ],
      gameobject_loot_template: [loot(9, 200), loot(9, 300), loot(10, 300)],
      worldforged_upgrade: [{ base_item: 200, target_item: 300, cost: 0, unlock_creature: 14834 }],
    })
    const { sources } = await collectSources(archive, { log: () => {} })
    expect(sources.get(200)?.map((s) => [s.type, s.id])).toEqual([['object', 9]])
    // Its own pickup elsewhere still counts.
    expect(sources.get(300)?.map((s) => [s.type, s.id])).toEqual([
      ['object', 10],
      ['upgrade', 200],
    ])
  })
})

describe('crafted upgrade kits', () => {
  it('links a crafted item to its look-alike tiers, up to the step limit', async () => {
    const archive = tables({
      item_template: [
        gear(10, 'Thick Draenic Gloves'),
        gear(11, 'Thick Draenic Gloves', '@Refined@'),
        gear(12, 'Thick Draenic Gloves', '@Superior@'),
        gear(13, 'Thick Draenic Gloves', '@Masterwork@'),
        // Same name, different look: not part of the chain.
        gear(14, 'Thick Draenic Gloves', '@Refined@', { displayid: 2 }),
        { entry: 50, name: 'Knothide Leather Upgrade Kit', class: 0, InventoryType: 0 },
        { entry: 60, name: 'Knothide Leather', class: 7, InventoryType: 0 },
      ],
      npc_trainer: [
        { SpellID: 500, ReqSkillLine: 165, ReqSkillRank: 300 },
        { SpellID: 501, ReqSkillLine: 165, ReqSkillRank: 300 },
      ],
    })
    const { sources, upgrades } = await collectSources(archive, {
      log: () => {},
      crafting: { skills: { '165': 'Leatherworking' }, maxSkillRank: 300, maxUpgradeSteps: 2 },
      craftSpells: [
        { spell: 500, item: 10, skillLine: 165, reagents: [{ id: 60, count: 6 }] },
        // The kit shares Knothide Leather with the gloves: it's their kit.
        { spell: 501, item: 50, skillLine: 165, reagents: [{ id: 60, count: 2 }] },
      ],
    })
    // The rank is an upgrade of the base, and made as the base is plus one kit per tier.
    const refined = sources.get(11)!
    expect(refined[0]).toEqual({ type: 'upgrade', id: 10, name: 'Refined upgrade kit', maps: [], requires: [10, 50] })
    expect(refined[1]).toMatchObject({
      type: 'crafted',
      profession: 'Leatherworking',
      reagents: [
        { id: 60, count: 6 },
        { id: 50, count: 1 },
      ],
    })
    expect(sources.get(12)![1]!.reagents).toEqual([
      { id: 60, count: 6 },
      { id: 50, count: 2 },
    ])
    expect(sources.get(12)?.[0]).toMatchObject({ id: 11, name: 'Superior upgrade kit' })
    expect(sources.has(13)).toBe(false) // Masterwork is past the limit
    expect(sources.has(14)).toBe(false)
    expect(upgrades.get(10)).toEqual([11])
    expect(upgrades.get(11)).toEqual([12])
  })

  it('prefers the kit named after a material over one sharing more materials', async () => {
    const archive = tables({
      item_template: [
        gear(10, 'Lionheart Helm'),
        gear(11, 'Lionheart Helm', '@Refined@'),
        { entry: 50, name: 'Thorium Bar Upgrade Kit', class: 0, InventoryType: 0 },
        { entry: 51, name: "Metalsmith's Elementium Upgrade Kit", class: 0, InventoryType: 0 },
        { entry: 60, name: 'Thorium Bar', class: 7, InventoryType: 0 },
        { entry: 61, name: 'Arcanite Bar', class: 7, InventoryType: 0 },
      ],
      npc_trainer: [
        { SpellID: 500, ReqSkillLine: 164, ReqSkillRank: 300 },
        { SpellID: 501, ReqSkillLine: 164, ReqSkillRank: 300 },
        { SpellID: 502, ReqSkillLine: 164, ReqSkillRank: 300 },
      ],
    })
    const { sources } = await collectSources(archive, {
      log: () => {},
      crafting: { skills: { '164': 'Blacksmithing' }, maxSkillRank: 300, maxUpgradeSteps: 2 },
      craftSpells: [
        { spell: 500, item: 10, skillLine: 164, reagents: [{ id: 60, count: 80 }, { id: 61, count: 12 }] },
        { spell: 501, item: 50, skillLine: 164, reagents: [{ id: 62, count: 1 }] },
        { spell: 502, item: 51, skillLine: 164, reagents: [{ id: 60, count: 1 }, { id: 61, count: 1 }] },
      ],
    })
    expect(sources.get(11)?.[0]?.requires).toEqual([10, 50])
  })
})

describe('dungeon loot variants', () => {
  it('gives a Heroic or Mythic version with no drop the base item boss drop', async () => {
    const archive = tables({
      item_template: [
        gear(559332, 'Signet of Burning Shadows'),
        gear(298385, 'Signet of Burning Shadows'),
        gear(298386, 'Signet of Burning Shadows'),
        gear(871, 'Flurry Axe'),
        gear(1550871, 'Flurry Axe'),
      ],
      creature_template: [
        { entry: 162703, lootid: 162703, name: 'His Majesty Darkandle', difficulty_entry_1: 262703, difficulty_entry_2: 362703 },
        { entry: 262703, lootid: 262703, name: 'His Majesty Darkandle' },
        { entry: 362703, lootid: 362703, name: 'His Majesty Darkandle' },
        { entry: 500, lootid: 500, name: 'Dungeon Trash', difficulty_entry_1: 501 },
        { entry: 501, lootid: 501, name: 'Dungeon Trash' },
      ],
      creature: [
        { guid: 1, id: 162703, map: 936 },
        { guid: 2, id: 500, map: 34 },
      ],
      creature_loot_template: [
        { Entry: 162703, Item: 559332, Reference: 0, Chance: 0, GroupId: 1 },
        { Entry: 262703, Item: 559332, Reference: 0, Chance: 0, GroupId: 1 },
        { Entry: 500, Item: 871, Reference: 0, Chance: 1, GroupId: 0 },
        { Entry: 501, Item: 1550871, Reference: 0, Chance: 1, GroupId: 0 },
      ],
      coa_dungeon_loot_variant: [
        { base_item: 559332, heroic_item: 298385, mythic_item: 298386 },
        { base_item: 871, heroic_item: 1550871, mythic_item: 0 },
      ],
    })
    const { sources } = await collectSources(archive, { log: () => {} })
    expect(sources.get(298385)).toEqual([
      expect.objectContaining({ type: 'drop', id: 162703, maps: [936], difficulty: 1 }),
    ])
    expect(sources.get(298386)).toEqual([expect.objectContaining({ id: 162703, difficulty: 2 })])
    // The base drops on Normal only now.
    expect(sources.get(559332)?.map((s) => s.difficulty ?? 0)).toEqual([0])
    // A version the loot tables already drop is left as the server built it.
    expect(sources.get(1550871)).toEqual([expect.objectContaining({ id: 500, difficulty: 1 })])
  })

  it("doesn't count a random pool a boss rolls as that boss's drops", async () => {
    // Avenger's Armor drops in Razorfen Kraul. Its Heroic version is one of ~1,000 items in
    // "Dungeon Spoils (Heroic)", which Bazil Thredd's Heroic copy (the Stockade) rolls per kill.
    const pool = Array.from({ length: 999 }, (_, i) => ({ Entry: 1202039, Item: 3_000_000 + i, Reference: 0, Chance: 0, GroupId: 1 }))
    const archive = tables({
      item_template: [
        gear(1488, "Avenger's Armor"),
        gear(1551488, "Avenger's Armor"),
      ],
      creature_template: [
        { entry: 6168, lootid: 6168, name: 'Roogug', difficulty_entry_1: 106168 },
        { entry: 106168, lootid: 106168, name: 'Roogug' },
        { entry: 1716, lootid: 1716, name: 'Bazil Thredd', difficulty_entry_1: 101716 },
        { entry: 101716, lootid: 101716, name: 'Bazil Thredd' },
      ],
      creature: [
        { guid: 1, id: 6168, map: 47 },
        { guid: 2, id: 1716, map: 34 },
      ],
      creature_loot_template: [
        { Entry: 6168, Item: 1488, Reference: 0, Chance: 0.08, GroupId: 0 },
        { Entry: 106168, Item: 1488, Reference: 0, Chance: 0.08, GroupId: 0 },
        { Entry: 101716, Item: 1202039, Reference: 1202039, Chance: 100, GroupId: 0 },
      ],
      reference_loot_template: [...pool, { Entry: 1202039, Item: 1551488, Reference: 0, Chance: 0, GroupId: 1 }],
      coa_dungeon_loot_variant: [{ base_item: 1488, heroic_item: 1551488, mythic_item: 0 }],
    })
    const { sources } = await collectSources(archive, { log: () => {} })
    const heroic = sources.get(1551488) ?? []
    expect(heroic.filter((s) => s.type === 'drop')).toEqual([
      expect.objectContaining({ id: 6168, maps: [47], difficulty: 1 }),
    ])
    // Nor does the rest of the pool read as Bazil Thredd's loot.
    expect(sources.get(3_000_000)).toBeUndefined()
  })
})

describe('learning spells', () => {
  it('link a recipe or trainer to the craft its spell teaches', async () => {
    // Formula: Enchant Weapon - Crusader casts 113065, which teaches the enchant 20034.
    const archive = tables({
      item_template: [
        { entry: 16252, name: 'Formula: Enchant Weapon - Crusader', class: 9, RequiredSkill: 333, RequiredSkillRank: 300, spellid_1: 113065 },
      ],
      npc_trainer: [{ SpellID: 113066, ReqSkillLine: 333, ReqSkillRank: 250 }],
    })
    const taught: Record<number, number[]> = { 113065: [113065, 20034], 113066: [113066, 20035] }
    const { sources } = await collectSources(archive, {
      log: () => {},
      crafting: { skills: { '333': 'Enchanting' }, maxSkillRank: 300, maxUpgradeSteps: 2 },
      taughtBy: (spell) => taught[spell] ?? [],
      craftSpells: [
        { spell: 20034, item: -20034, skillLine: 333 },
        { spell: 20035, item: -20035, skillLine: 333 },
      ],
    })
    expect(sources.get(-20034)).toEqual([
      expect.objectContaining({ type: 'crafted', id: 16252, profession: 'Enchanting', skillRank: 300 }),
    ])
    expect(sources.get(-20035)).toEqual([expect.objectContaining({ type: 'crafted', name: 'Trainer', skillRank: 250 })])
  })
})
