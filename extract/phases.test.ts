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
