import { describe, expect, it } from 'vitest'
import type { TalentInfo } from './schema.ts'
import { choicePairs } from './talentPairs.ts'

const talent = (id: number, row: number, column: number, extra: Partial<TalentInfo> = {}) =>
  ({ id, name: `T${id}`, row, column, ...extra }) as TalentInfo

describe('choicePairs', () => {
  it('pairs the two talents drawn in one spot, each with the other', () => {
    const [a, b, c] = [talent(1, 0, 0), talent(2, 0, 0), talent(3, 0, 1)]
    const pairs = choicePairs([a, b, c])
    expect(pairs.get(1)).toBe(b)
    expect(pairs.get(2)).toBe(a)
    expect(pairs.has(3)).toBe(false)
  })

  it('leaves out granted talents and free choices', () => {
    const pairs = choicePairs([talent(1, 0, 0), talent(2, 0, 0, { automatic: true }), talent(3, 1, 0), talent(4, 1, 0, { choiceGroup: 1 })])
    expect(pairs.size).toBe(0)
  })
})
