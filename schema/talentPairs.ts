/**
 * Two talents the game draws in one spot are a choice: a character learns one of them, not both.
 * The aura extraction and Masterwork's planner both pair them this way.
 */
import type { TalentInfo } from './schema.ts'

/** Whether the player buys the talent's ranks with points (not granted, not a free choice). */
export const isBought = (t: TalentInfo): boolean => !t.automatic && !t.choiceGroup

/**
 * The talents a tree draws two to a spot, each paired with the other: the player learns one of a
 * pair, as the game's talent window lets them.
 */
export function choicePairs(tree: TalentInfo[]): Map<number, TalentInfo> {
  const spots = new Map<string, TalentInfo[]>()
  for (const t of tree) {
    if (!isBought(t) || t.row === undefined || t.column === undefined) continue
    const key = `${t.row},${t.column}`
    spots.set(key, [...(spots.get(key) ?? []), t])
  }
  const pairs = new Map<number, TalentInfo>()
  for (const spot of spots.values()) {
    if (spot.length !== 2) continue
    const [a, b] = spot as [TalentInfo, TalentInfo]
    pairs.set(a.id, b)
    pairs.set(b.id, a)
  }
  return pairs
}
