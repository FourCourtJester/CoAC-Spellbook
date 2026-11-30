import type { RawSource } from './sources.ts'

/**
 * Works out the content phase in which a source, and so an item, becomes obtainable.
 *
 * A source's phase is the lowest phase among its maps, raised to the phase of every item it
 * requires (a quest's required and starting items, or the container an item comes from). Items
 * are resolved recursively, so a quest chain that needs a raid drop lands in the raid's phase.
 * `overrides` pins the phase of specific sources by "type:id", for example "vendor:12785".
 *
 * Infinity means the source cannot be placed: no known location and nothing to infer one from.
 */
export function createPhaseResolver(
  sources: Map<number, RawSource[]>,
  mapPhase: (map: number) => number,
  overrides: Record<string, number> = {},
) {
  const itemMemo = new Map<number, number>()
  const resolving = new Set<number>()

  function itemPhase(item: number): number {
    const memo = itemMemo.get(item)
    if (memo !== undefined) return memo
    // A cycle (an item needed to obtain itself) contributes nothing on this path.
    if (resolving.has(item)) return Infinity
    resolving.add(item)
    let best = Infinity
    for (const src of sources.get(item) ?? []) best = Math.min(best, sourcePhase(src))
    resolving.delete(item)
    itemMemo.set(item, best)
    return best
  }

  function sourcePhase(src: RawSource): number {
    const override = overrides[`${src.type}:${src.id}`]
    if (override !== undefined) return override

    const requires = src.requires ?? []
    let phase =
      src.maps.length > 0 ? Math.min(...src.maps.map(mapPhase)) : requires.length > 0 ? 1 : Infinity
    for (const item of requires) {
      // Items with no known source at all (crafted, scripted) can't tell us anything.
      if (!sources.has(item)) continue
      phase = Math.max(phase, itemPhase(item))
    }
    return phase
  }

  return { itemPhase, sourcePhase }
}
