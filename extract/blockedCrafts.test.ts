import { describe, expect, it } from 'vitest'
import { blockedCrafts } from './blockedCrafts.ts'
import type { RawSource } from './sources.ts'

const drop: RawSource = { type: 'drop', id: 1, name: 'Wolf', maps: [0] }
const craft = (reagents: number[], tool?: number): RawSource => ({
  type: 'crafted',
  id: 1,
  name: 'Craft',
  maps: [],
  reagents: reagents.map((id) => ({ id, count: 1 })),
  ...(tool !== undefined && { tool }),
})

describe('blockedCrafts', () => {
  it('counts a craft against the missing material at its root, through "Use:" crafts', () => {
    // Raw hide 1 (no source) is used to make cured hide 2, which goes into a gambeson 3.
    const sources = new Map([
      [2, [craft([], 1)]],
      [3, [craft([2, 4])]],
      [4, [drop]],
    ])
    expect(blockedCrafts(sources)).toEqual(new Map([[1, new Set([2, 3])]]))
    expect(blockedCrafts(new Map([...sources, [1, [drop]]])).size).toBe(0)
  })

  it("doesn't hold back what can be had another way, and copes with loops", () => {
    const sources = new Map([
      // Made from missing 1, but also dropped: 3 isn't held back.
      [2, [craft([1]), drop]],
      [3, [craft([2])]],
      // Made from each other, and 5 from missing 9 too.
      [5, [craft([6, 9])]],
      [6, [craft([5])]],
    ])
    expect(blockedCrafts(sources)).toEqual(new Map([[1, new Set([2])], [9, new Set([5, 6])]]))
  })

  it('counts a craft against its recipe when nothing gives the recipe', () => {
    const learned = (recipe: number): RawSource => ({ ...craft([4]), id: recipe, recipe })
    const sources = new Map([
      [2, [learned(9)]],
      [3, [learned(8)]],
      [4, [drop]],
      [8, [drop]],
    ])
    expect(blockedCrafts(sources)).toEqual(new Map([[9, new Set([2])]]))
  })
})
