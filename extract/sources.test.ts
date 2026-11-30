import { describe, expect, it } from 'vitest'
import { collapseSources, sourcePhase, type RawSource } from './sources.ts'

const drop = (id: number, maps: number[]): RawSource => ({ type: 'drop', id, name: `c${id}`, maps })

describe('collapseSources', () => {
  it('keeps few sources as they are, deduplicated', () => {
    expect(collapseSources([drop(1, [0]), drop(1, [0]), drop(2, [1])])).toEqual([drop(1, [0]), drop(2, [1])])
  })

  it('collapses many sources of one type into a count with the union of maps', () => {
    const many = [1, 2, 3, 4, 5, 6].map((id) => drop(id, [id % 2]))
    const vendor: RawSource = { type: 'vendor', id: 9, name: 'v', maps: [0] }
    expect(collapseSources([...many, vendor])).toEqual([
      { type: 'drop', maps: [0, 1], count: 6 },
      vendor,
    ])
  })
})

describe('sourcePhase', () => {
  const phaseOf = (m: number) => (m === 409 ? 2 : 1)
  it('is the lowest phase among the maps', () => {
    expect(sourcePhase({ maps: [409, 0] }, phaseOf)).toBe(1)
    expect(sourcePhase({ maps: [409] }, phaseOf)).toBe(2)
  })
  it('is Infinity when the location is unknown', () => {
    expect(sourcePhase({ maps: [] }, phaseOf)).toBe(Infinity)
  })
})
