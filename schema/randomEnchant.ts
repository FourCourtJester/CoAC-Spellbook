/**
 * Random enchants ("of the Bear"). Two kinds:
 *
 * - Random properties: each roll applies fixed enchantments (crafted gear on CoAC).
 * - Random suffixes: each roll's stats scale with the item. The server computes a suffix factor
 *   from RandPropPoints.dbc (item level, quality, slot), and each stat of the roll is
 *   floor(allocation * factor / 10000) (src/server/game/Entities/Item/ItemEnchantmentMgr.cpp,
 *   GenerateEnchSuffixFactor, and Player::ApplyEnchantment).
 */
import type { EnchantmentData, RandomEnchantOption, StatKey } from './schema.ts'

/**
 * Which of RandPropPoints' five columns an inventory type uses, or undefined when the slot gets
 * no suffix points. Mirrors GenerateEnchSuffixFactor.
 */
export function suffixSlotIndex(inventoryType: number): number | undefined {
  switch (inventoryType) {
    case 1: // head
    case 4: // shirt
    case 5: // chest
    case 7: // legs
    case 17: // two-hand
    case 20: // robe
      return 0
    case 3: // shoulder
    case 6: // waist
    case 8: // feet
    case 10: // hands
    case 12: // trinket
      return 1
    case 2: // neck
    case 9: // wrist
    case 11: // finger
    case 14: // shield
    case 16: // back
    case 23: // held in off-hand
      return 2
    case 13: // one-hand
    case 21: // main hand
    case 22: // off hand
      return 3
    case 15: // ranged
    case 25: // thrown
    case 26: // wand, gun
      return 4
    default:
      return undefined
  }
}

/** The stats one roll gives. `suffixFactor` is required for random suffixes. */
export function rollStats(
  option: RandomEnchantOption,
  enchantments: Record<number, EnchantmentData>,
  suffixFactor?: number,
): Partial<Record<StatKey, number>> {
  const stats: Partial<Record<StatKey, number>> = {}
  option.enchantments.forEach((id, k) => {
    const ench = enchantments[id]
    if (!ench?.stats) return
    const allocation = option.allocation?.[k]
    for (const [stat, amount] of Object.entries(ench.stats) as [StatKey, number][]) {
      const value = allocation !== undefined && suffixFactor !== undefined ? Math.floor((allocation * suffixFactor) / 10000) : amount
      if (value) stats[stat] = (stats[stat] ?? 0) + value
    }
  })
  return stats
}
