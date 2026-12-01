import { describe, expect, it } from 'vitest'
import { levelPhaseLookup, mapPhaseLookup, type ContentConfig } from './config.ts'

const base: ContentConfig = {
  currentPhase: 1, defaultPhase: 99, unplacedSources: 'exclude', minQuality: 0,
  phases: [
    { phase: 1, name: 'Launch', levelCap: 60 },
    { phase: 2, name: 'Raids' },
    { phase: 3, name: 'Outland', levelCap: 70 },
  ],
  maps: [{ id: 409, name: 'Molten Core', type: 'raid', phase: 2 }],
  sourcePhases: {}, difficultyPhases: {}, pvpStats: [], vendorLists: [], excludeReferences: [], extraCrafts: [], includeItems: [], excludeItems: [],
}

describe('levelPhaseLookup', () => {
  it('returns the first phase whose cap allows the level, carrying caps forward', () => {
    const phaseFor = levelPhaseLookup(base)
    expect(phaseFor(1)).toBe(1)
    expect(phaseFor(60)).toBe(1)
    expect(phaseFor(61)).toBe(3)
    expect(phaseFor(70)).toBe(3)
    expect(phaseFor(80)).toBe(Infinity)
  })

  it('puts everything in phase 1 when no phases are configured', () => {
    expect(levelPhaseLookup({ ...base, phases: [] })(80)).toBe(1)
  })
})

describe('mapPhaseLookup', () => {
  it('uses the default phase for unlisted maps', () => {
    const phaseOf = mapPhaseLookup(base)
    expect(phaseOf(409)).toBe(2)
    expect(phaseOf(12345)).toBe(99)
  })
})
