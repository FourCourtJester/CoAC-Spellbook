import type { RawSource } from './sources.ts'

/**
 * The materials and recipes with no known source, each with the crafts it holds back. A craft needs
 * its reagents and the recipe that teaches it or, for a "Use:" craft, the item used. What can only be made from a missing material is missing
 * too, so the crafts further along count against the material at the root: with no source for
 * Feralhide there's no Cured Feralhide, and so no gambesons.
 */
export function blockedCrafts(sources: Map<number, RawSource[]>): Map<number, Set<number>> {
  /** Items that can't be had, with the missing materials behind them. */
  const held = new Map<number, Set<number>>()
  const missing = (s: RawSource): Set<number> => {
    const roots = new Set<number>()
    if (s.type !== 'crafted') return roots
    for (const id of [s.tool, s.recipe, ...(s.reagents ?? []).map((r) => r.id)]) {
      if (id === undefined) continue
      if (!sources.has(id)) roots.add(id)
      else for (const root of held.get(id) ?? []) roots.add(root)
    }
    return roots
  }

  // Sets only grow, so this ends whatever loops the crafts make (a bar into an ingot and back).
  for (let changed = true; changed; ) {
    changed = false
    for (const [item, list] of sources) {
      const each = list.map(missing)
      if (each.some((roots) => roots.size === 0)) continue
      const all = new Set(each.flatMap((roots) => [...roots]))
      if (all.size > (held.get(item)?.size ?? 0)) {
        held.set(item, all)
        changed = true
      }
    }
  }

  const blocked = new Map<number, Set<number>>()
  for (const [item, list] of sources) {
    for (const s of list) {
      for (const root of missing(s)) {
        const crafts = blocked.get(root)
        if (crafts) crafts.add(item)
        else blocked.set(root, new Set([item]))
      }
    }
  }
  return blocked
}
