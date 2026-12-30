import type { ItemDataFile, PreviewDataFile } from '../schema/schema.ts'

type PreviewSource = Pick<
  ItemDataFile,
  | 'maps' | 'items' | 'spells' | 'procs' | 'enchantments' | 'randomEnchants' | 'randomSuffixes' | 'itemSets' | 'itemRefs'
  | 'factions' | 'enchants' | 'consumables'
>

/** The entries of `next` that `live` doesn't have, or has differently. */
function added<T>(live: Record<number, T>, next: Record<number, T>): Record<number, T> {
  return Object.fromEntries(
    Object.entries(next).filter(([id, value]) => JSON.stringify(live[Number(id)]) !== JSON.stringify(value)),
  )
}

function newIn<T extends { id: number }>(live: T[] | undefined, next: T[] | undefined): T[] {
  const ids = new Set((live ?? []).map((x) => x.id))
  return (next ?? []).filter((x) => !ids.has(x.id))
}

/**
 * What a coming phase adds: `next` is the data extracted at that phase, `live` the current phase's.
 * Holds only the differences, so a reader lays it over the live data; the live data itself never
 * mentions any of it.
 */
export function buildPreview(live: PreviewSource, next: PreviewSource, phase: number, name: string): Omit<PreviewDataFile, 'schemaVersion' | 'dataVersion' | 'release'> {
  const items = newIn(live.items, next.items)
  const previewIds = new Set(items.map((i) => i.id))
  const liveById = new Map(live.items.map((i) => [i.id, i]))
  const upgrades: Record<number, number> = {}
  const sources: PreviewDataFile['sources'] = {}
  for (const item of next.items) {
    const now = liveById.get(item.id)
    if (!now) continue
    if (item.upgradesTo !== undefined && previewIds.has(item.upgradesTo)) upgrades[item.id] = item.upgradesTo
    const known = new Set(now.sources.map((s) => JSON.stringify(s)))
    const more = item.sources.filter((s) => !known.has(JSON.stringify(s)))
    if (more.length) sources[item.id] = more
  }
  const liveMaps = new Set(live.maps.map((m) => m.id))
  return {
    phase,
    name,
    maps: next.maps.filter((m) => !liveMaps.has(m.id)),
    items,
    enchants: newIn(live.enchants, next.enchants),
    consumables: newIn(live.consumables, next.consumables),
    upgrades,
    sources,
    spells: added(live.spells, next.spells),
    ...(next.procs && { procs: added(live.procs ?? {}, next.procs) }),
    enchantments: added(live.enchantments, next.enchantments),
    randomEnchants: added(live.randomEnchants, next.randomEnchants),
    randomSuffixes: added(live.randomSuffixes, next.randomSuffixes),
    itemSets: added(live.itemSets, next.itemSets),
    itemRefs: added(live.itemRefs, next.itemRefs),
    factions: added(live.factions, next.factions),
  }
}
