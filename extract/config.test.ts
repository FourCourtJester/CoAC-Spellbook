import { describe, expect, it } from 'vitest'
import { itemLevelPhaseLookup, levelPhaseLookup, mapPhaseLookup, type ContentConfig } from './config.ts'

const base: ContentConfig = {
  currentPhase: 1, defaultPhase: 99, unplacedSources: 'exclude', minQuality: 0,
  phases: [
    { phase: 1, name: 'Launch', levelCap: 60 },
    { phase: 2, name: 'Raids' },
    { phase: 3, name: 'Outland', levelCap: 70 },
  ],
  maps: [{ id: 409, name: 'Molten Core', type: 'raid', phase: 2 }],
  sourcePhases: {}, difficultyPhases: {},
    mapDifficultyPhases: {}, factionPhases: {}, pvpStats: [], vendorLists: [], excludeReferences: [], excludeVendorItems: {}, extraCrafts: [], extraSources: [], includeItems: [], excludeItems: [], uncappedSources: [], uncappedMaps: [], creatureMaps: {},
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

describe('itemLevelPhaseLookup', () => {
  it("holds items above a phase's item level cap for a phase that allows them, carrying caps forward", () => {
    const config = {
      phases: [
        { phase: 1, name: 'Live', levelCap: 60, itemLevelCap: { default: 65, epic: 61 } },
        { phase: 2, name: "Zul'Gurub" },
        { phase: 3, name: 'Raids', itemLevelCap: 80 },
      ],
    } as ContentConfig
    const phaseFor = itemLevelPhaseLookup(config)
    expect(phaseFor(65, 3)).toBe(1) // a dungeon blue
    expect(phaseFor(61, 4)).toBe(1) // a heroic epic
    expect(phaseFor(62, 4)).toBe(3)
    expect(phaseFor(66, 3)).toBe(3)
    expect(phaseFor(90, 4)).toBe(Infinity)
  })
})
