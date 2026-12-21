import { describe, expect, it } from 'vitest'
import { rollStats, suffixSlotIndex } from './randomEnchant.ts'

const enchantments = {
  1: { text: '+$i Agility', stats: { agility: 0 } },
  2: { text: '+$i Stamina', stats: { stamina: 0 } },
  3: { text: '+5 Agility', stats: { agility: 5 } },
  4: { text: '+4 Hit Rating', stats: { hitRating: 4 } },
}

describe('rollStats', () => {
  it('sums fixed enchantments for random properties', () => {
    expect(rollStats({ suffix: 'of Accurate Strikes', chance: 1, enchantments: [3, 4] }, enchantments)).toEqual({
      agility: 5,
      hitRating: 4,
    })
  })

  it('scales random suffixes by allocation and suffix factor, rounding down', () => {
    const monkey = { suffix: 'of the Monkey', chance: 1, enchantments: [1, 2], allocation: [5263, 3509] }
    // 5263 * 38 / 10000 = 19.99 -> 19; 3509 * 38 / 10000 = 13.33 -> 13
    expect(rollStats(monkey, enchantments, 38)).toEqual({ agility: 19, stamina: 13 })
  })
})

describe('suffixSlotIndex', () => {
  it('groups slots like the server', () => {
    expect(suffixSlotIndex(1)).toBe(0) // head
    expect(suffixSlotIndex(10)).toBe(1) // hands
    expect(suffixSlotIndex(16)).toBe(2) // back
    expect(suffixSlotIndex(13)).toBe(3) // one-hand
    expect(suffixSlotIndex(26)).toBe(4) // wand
    expect(suffixSlotIndex(28)).toBeUndefined() // relic
  })
})
