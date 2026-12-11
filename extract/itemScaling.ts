import { STAT_KEYS, type Item } from '../../src/data/schema.ts'
import type { DbcFile } from './dbc.ts'

/**
 * CoAC's native item scaling (src/server/coa/AscensionNativeItemScaling.cpp). Loot and quest
 * rewards that scale keep their item ID, but each copy is stored with a level and takes that
 * level's row of the item's ladder in the client's ItemStat.dbc: item level, stats, damage, armor,
 * required level and sell price. A copy looted at level 60 gets the row for key 65, or the top of
 * the item's ladder when that is lower.
 *
 * ItemStat.dbc: 39 uint32 fields. 1 item, 2 level, 3-22 ten stat type/value pairs, 23-26 damage,
 * 27 armor, 28 armor for Reborn classes, 29-34 resistances, 35 block, 36 random property,
 * 37 required level, 38 sell price (AscensionItemLadder.cpp ParseRecord).
 */

/** The ladder key for a level 60 looter: ItemLadder::ClientKey(60), clamped to MaxLevel. */
export const LEVEL_60_KEY = 65
const MAX_LEVEL = 65
const HEIRLOOM = 7
const TABARD = 19

export interface LadderRow {
  level: number
  stats: Record<number, number>
  requiredLevel: number
  sellPrice: number
}

/** The ladder rows of the given items, by item, sorted by level; levels outside 1-65 dropped. */
export function readLadders(dbc: DbcFile, itemIds: Set<number>): Map<number, LadderRow[]> {
  const ladders = new Map<number, LadderRow[]>()
  for (let row = 0; row < dbc.records; row++) {
    const item = dbc.uint(row, 1)
    if (!itemIds.has(item)) continue
    const level = dbc.uint(row, 2)
    if (level < 1 || level > MAX_LEVEL) continue
    const stats: Record<number, number> = {}
    for (let i = 0; i < 10; i++) {
      const type = dbc.uint(row, 3 + 2 * i)
      const value = dbc.int(row, 4 + 2 * i)
      if (value) stats[type] = (stats[type] ?? 0) + value
    }
    const rows = ladders.get(item) ?? []
    rows.push({ level, stats, requiredLevel: dbc.uint(row, 37), sellPrice: dbc.uint(row, 38) })
    ladders.set(item, rows)
  }
  for (const rows of ladders.values()) rows.sort((a, b) => a.level - b.level)
  return ladders
}

/**
 * Whether the server would scale the item natively, short of having a ladder
 * (ItemLadder::ScalableItem and ItemScaling::NativeScalableEntry). The server checks for a
 * description starting "@Worldforged@"; the data has it as an uncoloured "Worldforged" tag.
 */
export function nativeScalable(item: Item): boolean {
  return (
    (item.class === 2 || item.class === 4) &&
    item.quality !== HEIRLOOM &&
    item.inventoryType !== 0 &&
    item.inventoryType !== TABARD &&
    item.itemLevel > 0 &&
    !item.scalingStatDistribution &&
    !(item.tag?.text === 'Worldforged' && !item.tag.color)
  )
}

/** The row a copy gets at a ladder key: the highest row at or below it, clamped to the ladder. */
export function rowAt(rows: LadderRow[], key: number): LadderRow | undefined {
  if (!rows.length) return undefined
  let found = rows[0]!
  for (const row of rows) if (row.level <= key) found = row
  return found
}

function money(copper: number): string {
  const g = Math.floor(copper / 10000)
  const s = Math.floor(copper / 100) % 100
  const c = copper % 100
  return [g && `${g}g`, (g || s) && `${s}s`, `${c}c`].filter(Boolean).join(' ')
}

function statText(stats: Record<number, number>): string {
  return Object.entries(stats)
    .map(([type, value]) => `${(STAT_KEYS as Record<number, string>)[Number(type)] ?? `stat${type}`} ${value}`)
    .join(', ')
}

/** reports/item-scaling.md: the gear in the data that a level 60 looter gets above its item level. */
export function itemScalingReport(items: Item[], ladders: Map<number, LadderRow[]>): string {
  const scalable = items.filter((i) => nativeScalable(i) && ladders.has(i.id))
  const raised = scalable
    .map((item) => ({ item, top: rowAt(ladders.get(item.id)!, LEVEL_60_KEY)! }))
    .filter(({ item, top }) => top.level > item.itemLevel)
    .sort((a, b) => b.item.quality - a.item.quality || b.top.level - a.top.level || a.item.id - b.item.id)

  const byGap = new Map<number, number>()
  for (const { item, top } of raised) byGap.set(top.level - item.itemLevel, (byGap.get(top.level - item.itemLevel) ?? 0) + 1)

  const cell = (s: string) => s.replace(/\|/g, '\\|')
  return [
    '# Native item scaling',
    '',
    'From the client\'s ItemStat.dbc, by the data update. CoAC scales loot and quest rewards per copy',
    '(AscensionNativeItemScaling.cpp): the item keeps its ID, but a copy looted at level 60 takes its',
    `ladder's row for level ${LEVEL_60_KEY}, or the ladder's top row when lower. The planner shows the stored item.`,
    'Worldforged-tagged items, heirlooms and items with ScalingStatDistribution are not scaled.',
    '',
    `- Gear in the data: ${items.length}`,
    `- Scalable with a ladder: ${scalable.length}`,
    `- Above its stored item level at level 60: ${raised.length}`,
    ...[...byGap].sort(([a], [b]) => a - b).map(([gap, n]) => `  - +${gap}: ${n}`),
    '',
    '| Item | Quality | Stored ilvl / req | At level 60 ilvl / req | Sell price | Stats at level 60 |',
    '| --- | --- | --- | --- | --- | --- |',
    ...raised.map(
      ({ item, top }) =>
        `| ${item.id} ${cell(item.name)} | ${item.quality} | ${item.itemLevel} / ${item.requiredLevel} | ` +
        `${top.level} / ${top.requiredLevel} | ${money(top.sellPrice)} | ${statText(top.stats)} |`,
    ),
    '',
  ].join('\n')
}
