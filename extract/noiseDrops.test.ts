import { describe, expect, it } from 'vitest'
import { pruneNoiseDrops } from './sources.ts'

const drop = (name: string, chance: number | undefined, maps = [209]) => ({ type: 'drop', name, chance, maps })

describe('pruneNoiseDrops', () => {
  it("leaves out 1%-or-less drops beside a better one (the Stockades prisoners' Vice Grips)", () => {
    const sources = [drop("Antu'sul", 35), drop('Defias Inmate', 0.1, [34]), drop('Defias Captive', 1, [34]), { type: 'container', name: 'Cache', maps: [0] }]
    expect(pruneNoiseDrops(sources).map((s) => s.name)).toEqual(["Antu'sul", 'Cache'])
  })

  it('keeps every source of an item that only ever drops rarely (world drops)', () => {
    const sources = [drop('Mob A', 0.02, [0]), drop('Mob B', 0.01, [1])]
    expect(pruneNoiseDrops(sources)).toEqual(sources)
  })

  it('keeps drops whose chance is unknown', () => {
    expect(pruneNoiseDrops([drop('Boss', 20), drop('Event', undefined)]).map((s) => s.name)).toEqual(['Boss', 'Event'])
  })

  it("doesn't trust a better drop from a creature nowhere in the world", () => {
    const sources = [drop('Winterfall Totemic', 4, []), drop('World mob', 0.05, [1])]
    expect(pruneNoiseDrops(sources)).toEqual(sources)
  })
})

describe('drop chances', () => {
  it('shares a group evenly among its rows without a chance, as the server rolls it', async () => {
    const { collectSources } = await import('./sources.ts')
    const rows: Record<string, Record<string, unknown>[]> = {
      item_template: [1, 2, 3, 4].map((entry) => ({ entry, name: `Item ${entry}`, class: 4, InventoryType: 1 })),
      creature_template: [{ entry: 8127, lootid: 8127, name: "Antu'sul" }],
      creature: [{ guid: 1, id: 8127, map: 209 }],
      creature_loot_template: [
        { Entry: 8127, Item: 1, Reference: 0, Chance: 0, GroupId: 1 },
        { Entry: 8127, Item: 2, Reference: 0, Chance: 0, GroupId: 1 },
        { Entry: 8127, Item: 3, Reference: 0, Chance: 50, GroupId: 1 },
        { Entry: 8127, Item: 4, Reference: 0, Chance: 0.5, GroupId: 0 },
      ],
    }
    const archive = {
      has: (t: string) => t in rows,
      readTable: async (t: string, onRow: (r: Record<string, unknown>) => void) => {
        ;(rows[t] ?? []).forEach(onRow)
        return { columns: [], rows: (rows[t] ?? []).length }
      },
      loadTable: async (t: string) => rows[t] ?? [],
      close: () => {},
    }
    const { sources } = await collectSources(archive as never, { log: () => {} })
    const chance = (item: number) => sources.get(item)?.[0]?.chance
    expect([chance(1), chance(2), chance(3), chance(4)]).toEqual([25, 25, 50, 0.5])
  })

  it("keeps a quest item's rare drops beside a better one, so its quest opens with the earliest", async () => {
    // Pristine Black Diamond: rare across the world, commoner in Zul'Gurub.
    const { collectSources } = await import('./sources.ts')
    const rows: Record<string, Record<string, unknown>[]> = {
      item_template: [
        { entry: 18335, name: 'Pristine Black Diamond', class: 12 },
        { entry: 1, name: 'Helm', class: 4, InventoryType: 1 },
      ],
      creature_template: [{ entry: 10, lootid: 10, name: 'World mob' }, { entry: 20, lootid: 20, name: 'Raid mob' }],
      creature: [{ guid: 1, id: 10, map: 0 }, { guid: 2, id: 20, map: 309 }],
      creature_loot_template: [18335, 1].flatMap((Item) => [
        { Entry: 10, Item, Reference: 0, Chance: 0.1, GroupId: 0 },
        { Entry: 20, Item, Reference: 0, Chance: 4, GroupId: 0 },
      ]),
    }
    const archive = {
      has: (t: string) => t in rows,
      readTable: async (t: string, onRow: (r: Record<string, unknown>) => void) => {
        ;(rows[t] ?? []).forEach(onRow)
        return { columns: [], rows: (rows[t] ?? []).length }
      },
      loadTable: async (t: string) => rows[t] ?? [],
      close: () => {},
    }
    const { sources } = await collectSources(archive as never, { log: () => {} })
    const maps = (item: number) => sources.get(item)?.flatMap((s) => s.maps).sort((a, b) => a - b)
    expect([maps(18335), maps(1)]).toEqual([[0, 309], [309]])
  })
})
