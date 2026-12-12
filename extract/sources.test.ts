import { describe, expect, it } from 'vitest'
import type { Row, TableSource } from './dumpArchive.ts'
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

  it('takes sources the data lacks from the config', async () => {
    const { sources } = await collectSources(tables({}), {
      log: () => {},
      extraSources: [{ item: 5, type: 'object', name: 'Mining in High-Risk zones', maps: [0, 1] }],
    })
    expect(sources.get(5)).toEqual([{ type: 'object', id: 0, name: 'Mining in High-Risk zones', maps: [0, 1] }])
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
