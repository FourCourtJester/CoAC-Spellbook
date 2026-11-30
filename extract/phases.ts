import type { QuestInfo, RawSource } from './sources.ts'

/**
 * Works out the content phase in which a source, and so an item, becomes obtainable.
 *
 * - A source's phase starts as the lowest phase among its maps.
 * - It is raised to the phase of every item it requires (the container an item comes from).
 * - A quest is raised to the phase of its required and starting items and of every prerequisite
 *   quest, so a quest given in a city at the end of a raid chain lands in the raid's phase.
 * - A drop at a higher difficulty is raised to that difficulty's phase (`difficultyPhases`).
 * - `overrides` pins specific sources by "type:id", for example "vendor:12785".
 *
 * Infinity means the source cannot be placed: no known location and nothing to infer one from.
 */
export function createPhaseResolver(
  sources: Map<number, RawSource[]>,
  quests: Map<number, QuestInfo>,
  mapPhase: (map: number) => number,
  options: { overrides?: Record<string, number>; difficultyPhases?: Record<string, number> } = {},
) {
  const overrides = options.overrides ?? {}
  const difficultyPhases = options.difficultyPhases ?? {}
  const itemMemo = new Map<number, number>()
  const questMemo = new Map<number, number>()
  const resolvingItems = new Set<number>()
  const resolvingQuests = new Set<number>()

  /** Lowest map phase; with no maps, 1 if something else can place it, else Infinity. */
  function base(maps: number[], placeable: boolean): number {
    if (maps.length > 0) return Math.min(...maps.map(mapPhase))
    return placeable ? 1 : Infinity
  }

  function raiseByItems(phase: number, items: number[]): number {
    for (const item of items) {
      // Items with no known source at all (crafted, scripted) can't tell us anything.
      if (!sources.has(item)) continue
      phase = Math.max(phase, itemPhase(item))
    }
    return phase
  }

  function itemPhase(item: number): number {
    const memo = itemMemo.get(item)
    if (memo !== undefined) return memo
    // A cycle (an item needed to obtain itself) contributes nothing on this path.
    if (resolvingItems.has(item)) return Infinity
    resolvingItems.add(item)
    let best = Infinity
    for (const src of sources.get(item) ?? []) best = Math.min(best, sourcePhase(src))
    resolvingItems.delete(item)
    itemMemo.set(item, best)
    return best
  }

  function questPhase(quest: number): number {
    const override = overrides[`quest:${quest}`]
    if (override !== undefined) return override
    const memo = questMemo.get(quest)
    if (memo !== undefined) return memo
    const info = quests.get(quest)
    if (!info) return Infinity
    if (resolvingQuests.has(quest)) return 1
    resolvingQuests.add(quest)
    const placeable = info.requires.some((i) => sources.has(i)) || info.prerequisites.length > 0
    let phase = raiseByItems(base(info.maps, placeable), info.requires)
    for (const prev of info.prerequisites) {
      const p = questPhase(prev)
      // An unknown prerequisite (missing from the data) doesn't block the quest.
      if (p !== Infinity || quests.has(prev)) phase = Math.max(phase, p)
    }
    resolvingQuests.delete(quest)
    questMemo.set(quest, phase)
    return phase
  }

  function sourcePhase(src: RawSource): number {
    const override = overrides[`${src.type}:${src.id}`]
    if (override !== undefined) return override
    if (src.type === 'quest') return questPhase(src.id)
    const requires = src.requires ?? []
    // A craft taught by a trainer has no location and needs nothing: it is always available.
    const placeable = requires.length > 0 || src.type === 'crafted'
    const phase = raiseByItems(base(src.maps, placeable), requires)
    const difficultyPhase = src.difficulty ? (difficultyPhases[String(src.difficulty)] ?? 1) : 1
    return Math.max(phase, difficultyPhase)
  }

  return { itemPhase, questPhase, sourcePhase }
}
