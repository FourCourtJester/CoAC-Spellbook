import { describe, expect, it } from 'vitest'
import type { Item, ItemDataFile } from '../schema/schema.ts'
import { buildPreview } from './preview.ts'

const item = (id: number, more: Partial<Item> = {}) => ({ id, name: `Item ${id}`, sources: [], ...more }) as unknown as Item

const data = (more: Partial<ItemDataFile>) =>
  ({
    maps: [], items: [], enchants: [], consumables: [], spells: {}, enchantments: {}, randomEnchants: {}, randomSuffixes: {},
    itemSets: {}, itemRefs: {}, factions: {}, ...more,
  }) as unknown as ItemDataFile

const quest = { type: 'quest', id: 7, name: 'Quest', maps: [0] } as Item['sources'][number]
const drop = { type: 'drop', id: 9, name: 'Hakkar', maps: [309] } as Item['sources'][number]

describe('buildPreview', () => {
  const live = data({
    maps: [{ id: 0, name: 'Eastern Kingdoms', type: 'world', phase: 0 }] as ItemDataFile['maps'],
    items: [item(1, { sources: [quest] }), item(2)],
    spells: { 10: 'Live text' },
  })
  const next = data({
    maps: [...live.maps, { id: 309, name: "Zul'Gurub", type: 'raid', phase: 3 }] as ItemDataFile['maps'],
    items: [item(1, { sources: [quest, drop] }), item(2, { upgradesTo: 3 }), item(3, { sources: [drop] })],
    spells: { 10: 'Live text', 11: 'New text' },
  })
  const preview = buildPreview(live, next, 3, "Zul'Gurub")

  it('holds only what the live data lacks', () => {
    expect(preview.items.map((i) => i.id)).toEqual([3])
    expect(preview.maps.map((m) => m.id)).toEqual([309])
    expect(preview.spells).toEqual({ 11: 'New text' })
  })

  it('lists what live items gain apart from them', () => {
    expect(preview.upgrades).toEqual({ 2: 3 })
    expect(preview.sources).toEqual({ 1: [drop] })
  })
})
