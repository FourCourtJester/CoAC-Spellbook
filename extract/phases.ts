import type { QuestInfo, RawSource } from './sources.ts'

/**
 * Works out the content phase in which a source, and so an item, becomes obtainable.
 *
 * - A source's phase starts as the lowest phase among its maps.
 * - It is raised to the phase of every item it requires (the container an item comes from, a
 *   vendor's tokens, a craft's recipe and materials).
 * - A craft needs every material it uses (and the recipe that teaches it, or the item it is made
 *   with for "Use:" crafts), and a vendor every token it charges: one with no known source at all makes it unobtainable.
 *   A craft a quest teaches also waits for the quest.
 * - A quest can be picked up once its giver's map, the item that starts it and every prerequisite
 *   quest are available, so a quest given in a city at the end of a raid chain lands in the raid's
 *   phase. A quest above a phase's level cap waits for a phase that allows it. It can be completed
 *   (its rewards) once the items it asks for are available too, and never if it asks for loot
 *   that nothing gives (as with crafting materials and vendor tokens). An item the quest hands out on
 *   accepting it only waits for the quest to be picked up.
 * - A quest that asks for a reputation waits for the phase it can be earned in (`factionPhases`).
 * - An upgrade waits for the raid whose boss opens it (`gateMaps`).
 * - A drop at a higher difficulty is raised to that difficulty's phase (`difficultyPhases`),
 *   or to the one it opens in on that map (`mapDifficultyPhases`).
 * - `overrides` pins specific sources by "type:id", for example "vendor:12785".
 *
 * Infinity means the source cannot be placed: no known location and nothing to infer one from.
 *
 * Items and quests can depend on themselves through a chain (a bar from a box that needs a gadget
 * made from the bar), so phases are found by iterating to a fixed point rather than by recursion:
 * everything starts unobtainable, and each pass lowers an item or quest to the best phase its
 * sources allow with the current estimates, until nothing changes. A loop alone can never make
 * anything obtainable, and the result doesn't depend on the order things are looked at.
 */
export function createPhaseResolver(
  sources: Map<number, RawSource[]>,
  quests: Map<number, QuestInfo>,
  mapPhase: (map: number) => number,
  options: {
    overrides?: Record<string, number>
    difficultyPhases?: Record<string, number>
    /** Difficulties that open later on one map: map ID, then difficulty, to its phase. */
    mapDifficultyPhases?: Record<string, Record<string, number>>
    /** Reputations that can only be earned from a phase on: faction, to its phase. */
    factionPhases?: Record<string, number>
    /** The phase whose level cap first allows a level (quests above the cap wait for a later one). */
    levelPhase?: (level: number) => number
    /** The earliest phase: of things available from the start (trainer crafts). Default 1. */
    firstPhase?: number
  } = {},
) {
  const overrides = options.overrides ?? {}
  const difficultyPhases = options.difficultyPhases ?? {}
  const firstPhase = options.firstPhase ?? 1
  const itemPhases = new Map<number, number>()
  /** When each quest can be completed, and when it can be picked up. */
  const questPhases = new Map<number, number>()
  const offerPhases = new Map<number, number>()
  const prerequisites = acyclicPrerequisites(quests)

  const itemPhase = (item: number) => itemPhases.get(item) ?? Infinity

  function questPhase(quest: number): number {
    const override = overrides[`quest:${quest}`]
    if (override !== undefined) return override
    return questPhases.get(quest) ?? Infinity
  }

  function offerPhase(quest: number): number {
    const override = overrides[`quest:${quest}`]
    if (override !== undefined) return override
    return offerPhases.get(quest) ?? Infinity
  }

  /** Lowest map phase; with no maps, 1 if something else can place it, else Infinity. */
  function base(maps: number[], placeable: boolean): number {
    if (maps.length > 0) return Math.min(...maps.map(mapPhase))
    return placeable ? firstPhase : Infinity
  }

  // Items only known as handed out by quests. Quest data can be loose about these (a chain where
  // only later quests hand out the item an earlier one asks for), so like items with no source
  // they don't hold anything back; they do count as obtainable for the checks in sourcePhase.
  const givenOnly = new Set<number>()
  for (const [item, list] of sources) if (list.every((s) => s.given)) givenOnly.add(item)

  function raiseByItems(phase: number, items: number[]): number {
    for (const item of items) {
      // Items with no known source at all (crafted, scripted) can't tell us anything.
      if (!sources.has(item) || givenOnly.has(item)) continue
      phase = Math.max(phase, itemPhase(item))
    }
    return phase
  }

  /** When a quest can be picked up: its giver's map, the item that starts it, earlier quests. */
  function evaluateOffer(quest: number, info: QuestInfo): number {
    const starters = info.starters ?? []
    // Items only known as handed out by quests don't place anything: a quest with no known giver
    // that asks for one (handed out by the next quest in its chain) stays unplaced.
    // The item that starts a quest does gate it, even when another quest hands it out (a parcel
    // to deliver).
    const known = (i: number) => sources.has(i) && !givenOnly.has(i)
    const placeable = starters.some((i) => sources.has(i)) || info.requires.some(known) || info.prerequisites.length > 0
    let phase = base(info.maps, placeable)
    if (info.level && options.levelPhase) phase = Math.max(phase, options.levelPhase(info.level))
    if (info.reputation) phase = Math.max(phase, options.factionPhases?.[String(info.reputation.faction)] ?? 0)
    for (const item of starters) if (sources.has(item)) phase = Math.max(phase, itemPhase(item))
    for (const prev of prerequisites.get(quest) ?? []) phase = Math.max(phase, questPhase(prev))
    return phase
  }

  function sourcePhase(src: RawSource): number {
    const override = overrides[`${src.type}:${src.id}`]
    if (override !== undefined) return override
    // An item handed out on accepting a quest only needs the quest to be offered; rewards need
    // it completed. Keeping these apart stops a loop: a quest asking for X, made from the Y it
    // hands out.
    if (src.type === 'quest') return src.given ? offerPhase(src.id) : questPhase(src.id)
    const requires = src.requires ?? []
    // A craft whose materials can't be obtained at all can't be made, and nothing can be bought
    // with a token that can't be obtained. Tokens from scripts (Mark of Triumph) have no source
    // in the data, so their vendors are placed by vendorLists, which overrides this.
    if (src.reagents?.some((r) => !sources.has(r.id))) return Infinity
    if (src.cost?.items?.some((c) => !sources.has(c.id))) return Infinity
    // Nor can anything be made with an item, or learned from a recipe, that can't be obtained.
    if (src.tool !== undefined && !sources.has(src.tool)) return Infinity
    if (src.recipe !== undefined && !sources.has(src.recipe)) return Infinity
    // A craft taught by a trainer has no location and needs nothing: it is always available.
    // Disenchanting works on gear that is always at hand.
    const placeable = requires.length > 0 || src.type === 'crafted' || src.via === 'disenchanting'
    let phase = raiseByItems(base(src.maps, placeable), requires)
    if (src.difficulty && src.maps.length) {
      phase = Math.max(
        phase,
        Math.min(...src.maps.map((m) => Math.max(mapPhase(m), options.mapDifficultyPhases?.[m]?.[String(src.difficulty)] ?? 0))),
      )
    }
    // A craft a quest teaches waits for the quest, and an upgrade for the raid that opens it.
    if (src.quest !== undefined) phase = Math.max(phase, questPhase(src.quest))
    if (src.gateMaps) phase = Math.max(phase, base(src.gateMaps, false))
    const difficultyPhase = src.difficulty ? (difficultyPhases[String(src.difficulty)] ?? firstPhase) : firstPhase
    return Math.max(phase, difficultyPhase)
  }

  // Iterate to the fixed point. Phases only go down, so this ends; the cap is a safety net.
  for (let pass = 0; pass < 1000; pass++) {
    let changed = false
    for (const [quest, info] of quests) {
      const offer = evaluateOffer(quest, info)
      if (offer < (offerPhases.get(quest) ?? Infinity)) {
        offerPhases.set(quest, offer)
        changed = true
      }
      // A quest asking for loot that nothing gives (a token from content that isn't in the data)
      // can't be completed.
      const phase = info.loot?.some((i) => !sources.has(i)) ? Infinity : raiseByItems(offer, info.requires)
      if (phase < (questPhases.get(quest) ?? Infinity)) {
        questPhases.set(quest, phase)
        changed = true
      }
    }
    for (const [item, list] of sources) {
      let best = Infinity
      for (const src of list) best = Math.min(best, sourcePhase(src))
      if (best < itemPhase(item)) {
        itemPhases.set(item, best)
        changed = true
      }
    }
    if (!changed) break
  }

  return { itemPhase, questPhase, sourcePhase }
}

/**
 * Quest prerequisites with any loops broken: a quest chain that leads back to itself doesn't hold
 * its quests back. The link that closes each loop (found by depth-first search) is dropped, and
 * prerequisites that aren't in the data are left out.
 */
function acyclicPrerequisites(quests: Map<number, QuestInfo>): Map<number, number[]> {
  const result = new Map<number, number[]>()
  const state = new Map<number, 'open' | 'done'>()
  for (const start of quests.keys()) {
    if (state.has(start)) continue
    // Iterative depth-first search, to stay safe on long chains.
    const stack: { quest: number; next: number }[] = [{ quest: start, next: 0 }]
    state.set(start, 'open')
    result.set(start, [])
    while (stack.length) {
      const top = stack[stack.length - 1]!
      const prereqs = quests.get(top.quest)?.prerequisites ?? []
      if (top.next >= prereqs.length) {
        state.set(top.quest, 'done')
        stack.pop()
        continue
      }
      const prev = prereqs[top.next++]!
      if (!quests.has(prev)) continue
      const seen = state.get(prev)
      if (seen === 'open') continue // closes a loop: drop this link
      result.get(top.quest)!.push(prev)
      if (seen === undefined) {
        state.set(prev, 'open')
        result.set(prev, [])
        stack.push({ quest: prev, next: 0 })
      }
    }
  }
  return result
}
