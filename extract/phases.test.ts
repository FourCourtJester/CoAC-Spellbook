import { describe, expect, it } from 'vitest'
import { createPhaseResolver } from './phases.ts'
import type { QuestInfo, RawSource } from './sources.ts'

// Map 0 is phase 1, map 469 (Blackwing Lair) is phase 2.
const mapPhase = (m: number) => (m === 469 ? 2 : 1)

const HEAD = 100 // drops in BWL, starts a quest
const REWARD = 200 // reward of the quest started by HEAD, given in Stormwind
const BOX = 300 // sold in Stormwind
const IN_BOX = 400

const CHAIN_REWARD = 500 // reward of quest 8, which follows quest 7

const sources = new Map<number, RawSource[]>([
  [HEAD, [{ type: 'drop', id: 1, name: 'Nefarian', maps: [469] }]],
  [REWARD, [{ type: 'quest', id: 7, name: 'The Lord of Blackrock', maps: [0] }]],
  [CHAIN_REWARD, [{ type: 'quest', id: 8, name: 'The Lord of Blackrock', maps: [0] }]],
  [BOX, [{ type: 'vendor', id: 2, name: 'Vendor', maps: [0] }]],
  [IN_BOX, [{ type: 'container', id: BOX, name: '', maps: [0], requires: [BOX] }]],
])

const quests = new Map<number, QuestInfo>([
  [7, { maps: [0], requires: [HEAD], prerequisites: [] }],
  [8, { maps: [0], requires: [], prerequisites: [7] }],
])

describe('createPhaseResolver', () => {
  it('uses the lowest map phase', () => {
    const { itemPhase } = createPhaseResolver(sources, quests, mapPhase)
    expect(itemPhase(HEAD)).toBe(2)
    expect(itemPhase(BOX)).toBe(1)
  })

  it('raises quests to the phase of their required items', () => {
    expect(createPhaseResolver(sources, quests, mapPhase).itemPhase(REWARD)).toBe(2)
  })

  it('raises quests to the phase of their prerequisite quests', () => {
    expect(createPhaseResolver(sources, quests, mapPhase).itemPhase(CHAIN_REWARD)).toBe(2)
  })

  it('places a quest with no giver by its starting item', () => {
    const q = new Map(quests)
    q.set(7, { maps: [], requires: [HEAD], prerequisites: [] })
    expect(createPhaseResolver(sources, q, mapPhase).itemPhase(REWARD)).toBe(2)
  })

  it('follows containers', () => {
    const { itemPhase } = createPhaseResolver(sources, quests, mapPhase, { overrides: { 'vendor:2': 3 } })
    expect(itemPhase(IN_BOX)).toBe(3)
  })

  it('applies source overrides', () => {
    expect(createPhaseResolver(sources, quests, mapPhase, { overrides: { 'drop:1': 1 } }).itemPhase(REWARD)).toBe(1)
  })

  it('keeps a difficulty back on the maps where it opens later', () => {
    const drop = (map: number, difficulty?: 1 | 2 | 3): RawSource => ({
      type: 'drop', id: 1, name: '', maps: [map], ...(difficulty && { difficulty }),
    })
    const s = new Map<number, RawSource[]>([
      [1, [drop(309)]],
      [2, [drop(309, 1)]],
      [3, [drop(0, 1)]],
    ])
    const { itemPhase } = createPhaseResolver(s, new Map(), (m) => (m === 309 ? 3 : 1), {
      difficultyPhases: { '1': 1 },
      mapDifficultyPhases: { '309': { '1': 90 } },
    })
    expect([1, 2, 3].map(itemPhase)).toEqual([3, 90, 1])
  })

  it('holds a quest back until its reputation can be earned', () => {
    const quest = (faction: number): QuestInfo => ({ maps: [0], requires: [], prerequisites: [], reputation: { faction, rank: 5 } })
    const s = new Map<number, RawSource[]>([
      [1, [{ type: 'quest', id: 10, name: '', maps: [0] }]],
      [2, [{ type: 'quest', id: 11, name: '', maps: [0] }]],
    ])
    const { itemPhase } = createPhaseResolver(s, new Map([[10, quest(270)], [11, quest(529)]]), () => 0, {
      firstPhase: 0,
      factionPhases: { '270': 3 },
    })
    expect([1, 2].map(itemPhase)).toEqual([3, 0])
  })

  it('raises drops to their difficulty phase', () => {
    const s = new Map<number, RawSource[]>([
      [1, [{ type: 'drop', id: 1, name: '', maps: [0], difficulty: 2 }]],
      [2, [{ type: 'drop', id: 1, name: '', maps: [0], difficulty: 1 }]],
    ])
    const { itemPhase } = createPhaseResolver(s, new Map(), mapPhase, { difficultyPhases: { '1': 1, '2': 3 } })
    expect(itemPhase(1)).toBe(3)
    expect(itemPhase(2)).toBe(1)
  })

  it('treats trainer crafts as always available', () => {
    const s = new Map<number, RawSource[]>([[1, [{ type: 'crafted', id: 10015, name: 'Trainer', maps: [] }]]])
    expect(createPhaseResolver(s, new Map(), mapPhase).itemPhase(1)).toBe(1)
  })

  it('blocks crafts whose materials have no source at all', () => {
    const s = new Map<number, RawSource[]>([
      [50, [{ type: 'drop', id: 1, name: 'Ore node', maps: [0] }]],
      [60, [{ type: 'crafted', id: 9, name: 'Trainer', maps: [], reagents: [{ id: 50, count: 2 }] }]],
      [61, [{ type: 'crafted', id: 9, name: 'Trainer', maps: [], reagents: [{ id: 50, count: 2 }, { id: 999, count: 1 }] }]],
    ])
    const { itemPhase } = createPhaseResolver(s, new Map(), mapPhase)
    expect(itemPhase(60)).toBe(1)
    expect(itemPhase(61)).toBe(Infinity)
  })

  it('blocks vendor items whose tokens have no source, unless the vendor is pinned', () => {
    const vendor = (id: number, token: number): RawSource => ({
      type: 'vendor',
      id,
      name: '',
      maps: [],
      cost: { items: [{ id: token, count: 1 }] },
      requires: [token],
    })
    const s = new Map<number, RawSource[]>([
      [50, [{ type: 'drop', id: 1, name: 'Boss', maps: [0] }]],
      [60, [vendor(7, 50)]],
      [61, [vendor(8, 999)]],
      [62, [vendor(9, 999)]],
    ])
    const { itemPhase } = createPhaseResolver(s, new Map(), mapPhase, { overrides: { 'vendor:9': 1 } })
    expect(itemPhase(60)).toBe(1)
    expect(itemPhase(61)).toBe(Infinity)
    expect(itemPhase(62)).toBe(1)
  })

  it('blocks crafts made with an item that has no source', () => {
    const use = (tool: number): RawSource => ({ type: 'crafted', id: tool, name: 'Use: Eye', maps: [], tool, requires: [tool] })
    const s = new Map<number, RawSource[]>([
      [70, [{ type: 'drop', id: 1, name: 'Boss', maps: [0] }]],
      [80, [use(70)]],
      [81, [use(999)]],
    ])
    const { itemPhase } = createPhaseResolver(s, new Map(), mapPhase)
    expect(itemPhase(80)).toBe(1)
    expect(itemPhase(81)).toBe(Infinity)
  })

  it('blocks crafts whose recipe has no source, unless there is another way or it is pinned', () => {
    const taught = (recipe: number): RawSource => ({ type: 'crafted', id: recipe, name: 'Formula', maps: [], recipe, requires: [recipe] })
    const s = new Map<number, RawSource[]>([
      [70, [{ type: 'drop', id: 1, name: 'Boss', maps: [0] }]],
      [80, [taught(70)]],
      [81, [taught(999)]],
      [82, [taught(999), { type: 'crafted', id: 5, name: 'Trainer', maps: [] }]],
      [83, [taught(998)]],
    ])
    const { itemPhase } = createPhaseResolver(s, new Map(), mapPhase, { overrides: { 'crafted:998': 1 } })
    expect(itemPhase(80)).toBe(1)
    expect(itemPhase(81)).toBe(Infinity)
    expect(itemPhase(82)).toBe(1)
    expect(itemPhase(83)).toBe(1)
  })

  it('places a quest that asks for an item made from the item it hands out', () => {
    // A Taste of Flame: the quest gives a Stone of Relu (SHELL); using it makes the Filled
    // Cursed Ooze Jar (JAR) the quest asks for; the reward is REWARD.
    const SHELL = 1
    const JAR = 2
    const REWARD = 3
    const q = new Map<number, QuestInfo>([[40, { maps: [0], requires: [JAR], prerequisites: [] }]])
    const s = new Map<number, RawSource[]>([
      [SHELL, [{ type: 'quest', id: 40, name: 'A Taste of Flame', maps: [0], given: true }]],
      [JAR, [{ type: 'crafted', id: SHELL, name: 'Use: Shell', maps: [], tool: SHELL, requires: [SHELL] }]],
      [REWARD, [{ type: 'quest', id: 40, name: 'A Taste of Flame', maps: [0] }]],
    ])
    const { itemPhase } = createPhaseResolver(s, q, mapPhase)
    expect(itemPhase(SHELL)).toBe(1)
    expect(itemPhase(JAR)).toBe(1)
    expect(itemPhase(REWARD)).toBe(1)
  })

  it('does not hold a quest back for an item only later quests hand out', () => {
    // Linken: Aquementas (50) asks for the Silver Totem (TOTEM), which only quests after it hand out.
    const TOTEM = 7
    const q = new Map<number, QuestInfo>([
      [50, { maps: [1], requires: [TOTEM], prerequisites: [] }],
      [51, { maps: [1], requires: [], prerequisites: [50] }],
    ])
    const s = new Map<number, RawSource[]>([
      [TOTEM, [{ type: 'quest', id: 51, name: 'Later', maps: [1], given: true }]],
      [8, [{ type: 'quest', id: 51, name: 'Later', maps: [1] }]],
    ])
    const { questPhase, itemPhase } = createPhaseResolver(s, q, mapPhase)
    expect(questPhase(50)).toBe(1)
    expect(itemPhase(8)).toBe(1)
  })

  it('does not place a quest by an item only the next quest hands out', () => {
    // Mission: Kill the Messenger (60) has no known giver and asks for an item quest 61 hands out.
    const q = new Map<number, QuestInfo>([
      [60, { maps: [], requires: [9], prerequisites: [] }],
      [61, { maps: [], requires: [], prerequisites: [60] }],
    ])
    const s = new Map<number, RawSource[]>([
      [9, [{ type: 'quest', id: 61, name: 'Next', maps: [], given: true }]],
      [10, [{ type: 'quest', id: 61, name: 'Next', maps: [] }]],
    ])
    const { questPhase, itemPhase } = createPhaseResolver(s, q, mapPhase)
    expect(questPhase(60)).toBe(Infinity)
    expect(itemPhase(10)).toBe(Infinity)
  })

  it('offers a quest started by an item another quest hands out', () => {
    // Thalanaar Delivery (71) starts from a parcel quest 70 hands out.
    const q = new Map<number, QuestInfo>([
      [70, { maps: [469], requires: [], prerequisites: [] }],
      [71, { maps: [], starters: [11], requires: [], prerequisites: [] }],
    ])
    const s = new Map<number, RawSource[]>([
      [11, [{ type: 'quest', id: 70, name: 'Parcel', maps: [469], given: true }]],
      [12, [{ type: 'quest', id: 71, name: 'Thalanaar Delivery', maps: [] }]],
    ])
    expect(createPhaseResolver(s, q, mapPhase).itemPhase(12)).toBe(2)
  })

  it('blocks quests asking for loot that nothing gives, but not for quest items', () => {
    // A tier exchange: a Desecrated token (12) with no source. A quest object (13) with no source
    // is handed out by a script, so it doesn't block.
    const q = new Map<number, QuestInfo>([
      [90, { maps: [0], requires: [12], loot: [12], prerequisites: [] }],
      [91, { maps: [0], requires: [13], prerequisites: [] }],
    ])
    const s = new Map<number, RawSource[]>([
      [14, [{ type: 'quest', id: 90, name: 'Tier exchange', maps: [0] }]],
      [15, [{ type: 'quest', id: 91, name: 'Scripted', maps: [0] }]],
    ])
    const { itemPhase } = createPhaseResolver(s, q, mapPhase)
    expect(itemPhase(14)).toBe(Infinity)
    expect(itemPhase(15)).toBe(1)
  })

  it('keeps quests above the level cap out', () => {
    const q = new Map<number, QuestInfo>([
      [80, { maps: [0], level: 60, requires: [], prerequisites: [] }],
      [81, { maps: [0], level: 62, requires: [], prerequisites: [] }],
      [82, { maps: [0], level: 58, requires: [], prerequisites: [81] }],
    ])
    const levelPhase = (level: number) => (level <= 60 ? 1 : Infinity)
    const { questPhase } = createPhaseResolver(new Map(), q, mapPhase, { levelPhase })
    expect(questPhase(80)).toBe(1)
    expect(questPhase(81)).toBe(Infinity)
    expect(questPhase(82)).toBe(Infinity)
  })

  it('waits for the item that starts a quest before offering it', () => {
    const q = new Map<number, QuestInfo>([[41, { maps: [0], starters: [5], requires: [], prerequisites: [] }]])
    const s = new Map<number, RawSource[]>([
      [5, [{ type: 'drop', id: 1, name: 'Raid boss', maps: [469] }]],
      [6, [{ type: 'quest', id: 41, name: 'Head of the boss', maps: [0] }]],
    ])
    expect(createPhaseResolver(s, q, mapPhase).itemPhase(6)).toBe(2)
  })

  it('does not cache answers that were cut short by a cycle', () => {
    // Gadget drops in phase 1 or is crafted from Bar; Bar only comes out of a box that needs a
    // Gadget. Asking about Gadget first reaches Bar while Gadget is still being worked out: that
    // path is cut short, but Bar is really phase 1 (through the dropped Gadget) and must not be
    // remembered as unobtainable.
    const GADGET = 1
    const BAR = 2
    const s = new Map<number, RawSource[]>([
      [GADGET, [
        { type: 'crafted', id: 10, name: 'Trainer', maps: [], reagents: [{ id: BAR, count: 1 }], requires: [BAR] },
        { type: 'drop', id: 5, name: 'Mob', maps: [0] },
      ]],
      [BAR, [{ type: 'container', id: 9, name: 'Box', maps: [], requires: [GADGET] }]],
    ])
    const resolver = createPhaseResolver(s, new Map(), mapPhase)
    expect(resolver.itemPhase(GADGET)).toBe(1)
    expect(resolver.itemPhase(BAR)).toBe(1)
  })

  it('does not let a quest chain that loops back on itself block its quests', () => {
    const q = new Map<number, QuestInfo>([
      [101, { maps: [0], requires: [], prerequisites: [102] }],
      [102, { maps: [0], requires: [], prerequisites: [101] }],
    ])
    const s = new Map<number, RawSource[]>([[80, [{ type: 'quest', id: 101, name: 'Loop', maps: [0] }]]])
    const { itemPhase, questPhase } = createPhaseResolver(s, q, mapPhase)
    expect(questPhase(101)).toBe(1)
    expect(questPhase(102)).toBe(1)
    expect(itemPhase(80)).toBe(1)
  })

  it('treats disenchanting as always available', () => {
    const s = new Map<number, RawSource[]>([[70, [{ type: 'container', id: 41, name: 'Disenchanting', maps: [], via: 'disenchanting' }]]])
    expect(createPhaseResolver(s, new Map(), mapPhase).itemPhase(70)).toBe(1)
  })

  it('treats unplaced sources as Infinity and survives cycles', () => {
    const s = new Map<number, RawSource[]>([
      [1, [{ type: 'drop', id: 1, name: '', maps: [] }]],
      [2, [{ type: 'container', id: 3, name: '', maps: [], requires: [3] }]],
      [3, [{ type: 'container', id: 2, name: '', maps: [], requires: [2] }]],
    ])
    const { itemPhase } = createPhaseResolver(s, new Map(), mapPhase)
    expect(itemPhase(1)).toBe(Infinity)
    expect(itemPhase(2)).toBe(Infinity)
  })
})
