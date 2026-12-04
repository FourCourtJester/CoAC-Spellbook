import { describe, expect, it } from 'vitest'
import type { Item } from '../../src/data/schema.ts'
import { enrichItems, type ClientLookup } from './enrich.ts'

const client: ClientLookup = {
  spellStat: (id) => (id === 101638 ? { stat: 'pvePower', value: 38 } : undefined),
  spellText: (id) => ({ 23930: 'Increases attack power by 80 when fighting Undead.', 500: 'Set bonus.' })[id] ?? '',
  enchantment: (id) =>
    ({
      3312: { text: '+8 Strength', stats: { strength: 8 }, resistances: {}, spells: [] },
      790257: { text: '+10 Stamina', stats: { stamina: 10 }, resistances: {}, spells: [] },
    })[id],
  randomPropertyInfo: (id) => (id === 13257 ? { suffix: 'of the Steadfast', enchantments: [790257] } : undefined),
  itemSetInfo: (id) => (id === 1 ? { name: 'The Gladiator', items: [11729], bonuses: [{ pieces: 2, spell: 500 }] } : undefined),
  randomSuffixInfo: (id) =>
    id === 5 ? { suffix: 'of the Monkey', enchantments: [2802, 2803], allocation: [5263, 3509] } : undefined,
  suffixFactor: (itemLevel, quality, slot) => (itemLevel === 60 && quality === 3 && slot === 0 ? 38 : undefined),
}

function item(overrides: Partial<Item>): Item {
  return {
    id: 1, name: 'Item', quality: 4, itemLevel: 60, requiredLevel: 60, inventoryType: 1, class: 4, subclass: 4,
    allowableClass: -1, allowableRace: -1, bonding: 1, maxCount: 0, stats: { strength: 10 }, sources: [], phase: 1,
    ...overrides,
  }
}

describe('enrichItems suffixes', () => {
  it('records the suffix factor and the suffix rolls with their allocations', () => {
    const items = [item({ quality: 3, randomEnchant: { kind: 'suffix', group: 900 } })]
    const tables = enrichItems(items, client, new Map([[900, [{ ench: 5, chance: 4 }]]]))
    expect(items[0]!.randomEnchant).toEqual({ kind: 'suffix', group: 900, factor: 38 })
    expect(tables.randomSuffixes[900]).toEqual([
      { id: 5, suffix: 'of the Monkey', chance: 4, enchantments: [2802, 2803], allocation: [5263, 3509] },
    ])
  })
})

describe('enrichItems', () => {
  it('turns CoAC stat spells into stats and keeps other spells', () => {
    const items = [item({ spells: [{ id: 101638, trigger: 1 }, { id: 23930, trigger: 1 }] })]
    const tables = enrichItems(items, client, new Map())
    expect(items[0]!.stats).toEqual({ strength: 10, pvePower: 38 })
    expect(items[0]!.spells).toEqual([{ id: 23930, trigger: 1 }])
    expect(tables.spells).toEqual({ 23930: 'Increases attack power by 80 when fighting Undead.' })
  })

  it('drops the spell list when every spell was a stat', () => {
    const items = [item({ spells: [{ id: 101638, trigger: 1 }] })]
    enrichItems(items, client, new Map())
    expect(items[0]!.spells).toBeUndefined()
  })

  it('builds socket bonus, random enchant and item set tables', () => {
    const items = [item({ socketBonus: 3312, itemSet: 1, randomEnchant: { kind: 'property', group: 16200 } })]
    const tables = enrichItems(items, client, new Map([[16200, [{ ench: 13257, chance: 1.5 }, { ench: 99999, chance: 1 }]]]))
    expect(tables.enchantments[3312]).toEqual({ text: '+8 Strength', stats: { strength: 8 } })
    expect(tables.enchantments[790257]).toEqual({ text: '+10 Stamina', stats: { stamina: 10 } })
    expect(tables.randomEnchants[16200]).toEqual([{ id: 13257, suffix: 'of the Steadfast', chance: 1.5, enchantments: [790257] }])
    expect(tables.itemSets[1]).toEqual({ name: 'The Gladiator', items: [11729], bonuses: [{ pieces: 2, spell: 500 }] })
    expect(tables.spells[500]).toBe('Set bonus.')
  })
})
