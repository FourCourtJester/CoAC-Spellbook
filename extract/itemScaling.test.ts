import { describe, expect, it } from 'vitest'
import type { Item } from '../../src/data/schema.ts'
import { DbcFile } from './dbc.ts'
import { itemScalingReport, nativeScalable, readLadders, rowAt } from './itemScaling.ts'
import { makeDbc } from './testDbc.ts'

/** An ItemStat.dbc row: item, level, one stat pair, required level and sell price. */
const row = (id: number, item: number, level: number, stat: [number, number], req: number, sell: number) => ({
  0: id, 1: item, 2: level, 3: stat[0], 4: stat[1], 37: req, 38: sell,
})

const item = (id: number, over: Partial<Item> = {}): Item =>
  ({
    id, name: `Item ${id}`, quality: 4, itemLevel: 60, requiredLevel: 55, inventoryType: 11, class: 4, subclass: 0,
    allowableClass: -1, allowableRace: -1, bonding: 1, maxCount: 0, stats: {}, sources: [], ...over,
  }) as Item

describe('native item scaling', () => {
  const dbc = new DbcFile(
    makeDbc(39, [
      row(1, 500820, 58, [5, 10], 53, 18000),
      row(2, 500820, 60, [5, 11], 55, 19930),
      row(3, 500820, 62, [5, 12], 57, 19916),
      row(4, 500820, 70, [5, 20], 65, 30000), // above MaxLevel: dropped
      row(5, 999, 66, [5, 1], 1, 1), // not in the data
      row(6, 600, 60, [7, 5], 55, 1), // tops out at its own level
    ]),
  )
  const ladders = readLadders(dbc, new Set([500820, 600]))

  it('reads ladders for the given items, dropping levels above 65', () => {
    expect(ladders.get(500820)!.map((r) => r.level)).toEqual([58, 60, 62])
    expect(ladders.has(999)).toBe(false)
    expect(rowAt(ladders.get(500820)!, 65)).toMatchObject({ level: 62, requiredLevel: 57, sellPrice: 19916, stats: { 5: 12 } })
    expect(rowAt(ladders.get(500820)!, 59)!.level).toBe(58)
    expect(rowAt(ladders.get(500820)!, 10)!.level).toBe(58)
  })

  it('skips Worldforged-tagged items, heirlooms and non-gear classes', () => {
    expect(nativeScalable(item(1))).toBe(true)
    expect(nativeScalable(item(1, { tag: { text: 'Worldforged' } }))).toBe(false)
    expect(nativeScalable(item(1, { quality: 7 }))).toBe(false)
    expect(nativeScalable(item(1, { class: 15 }))).toBe(false)
    expect(nativeScalable(item(1, { scalingStatDistribution: 3 }))).toBe(false)
  })

  it('reports the gear a level 60 looter gets above its stored level', () => {
    const report = itemScalingReport([item(500820, { name: 'Ring of Embered Thought' }), item(600)], ladders)
    expect(report).toContain('- Above its stored item level at level 60: 1')
    expect(report).toContain('  - +2: 1')
    expect(report).toContain('| 500820 Ring of Embered Thought | 4 | 60 / 55 | 62 / 57 | 1g 99s 16c | intellect 12 |')
    expect(report).not.toContain('| 600 ')
    const tagged = itemScalingReport([item(500820, { tag: { text: 'Worldforged' } })], ladders)
    expect(tagged).toContain('- Scalable with a ladder: 0')
  })
})
