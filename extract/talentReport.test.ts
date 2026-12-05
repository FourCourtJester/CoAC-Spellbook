import { describe, expect, it } from 'vitest'
import type { ClassInfo, TalentInfo } from '../../src/data/schema.ts'
import { effectText, talentConditionalsReport } from './talentReport.ts'

const talent = (t: Partial<TalentInfo> & Pick<TalentInfo, 'id' | 'name' | 'ranks'>): TalentInfo => t

const cls = {
  id: 1,
  name: 'Templar',
  specs: [{ id: 7, name: 'Defender' }],
  talents: [
    talent({ id: 1, name: 'Parry Dance', spec: 7, ranks: [{ spell: 6, text: 'Parry.', effects: [{ target: 'parry', value: 15, notCounted: 'proc', stacks: 5 }] }] }),
    talent({ id: 2, name: 'Battle Shout', ranks: [{ spell: 8, text: 'Shout.', effects: [{ target: 'attackPower', value: 50, notCounted: 'active' }] }] }),
    talent({ id: 3, name: 'Sunder', ranks: [{ spell: 9, text: 'Sunder.', effects: [{ target: 'critMelee', value: 3, debuff: true }] }] }),
    talent({ id: 4, name: 'Rampage', ranks: [{ spell: 10, text: 'Increases your attack power for 10 sec.', effects: [] }] }),
    talent({ id: 5, name: 'Toughness', ranks: [{ spell: 11, text: 'Armor.', effects: [{ target: 'armor', value: 10, percent: true }] }] }),
  ],
} as unknown as ClassInfo

describe('talentConditionalsReport', () => {
  const report = talentConditionalsReport([cls])

  it('lists conditional talents by tree, with their kind and top rank', () => {
    expect(report).toContain('3 conditional talents; 1 worth a look.')
    expect(report).toMatch(/### Class tree[\s\S]*\| Battle Shout \| 1 \| Cast \| \+50 attackPower \|/)
    expect(report).toContain('| Sunder | 1 | Debuff | +3 critMelee |')
    expect(report).toMatch(/### Defender[\s\S]*\| Parry Dance \| 1 \| Proc, 5 stacks \| \+15 parry \|/)
  })

  it('lists talents whose text reads like a temporary effect, but not always-on ones', () => {
    expect(report).toContain('- Rampage (4): Increases your attack power for 10 sec.')
    expect(report).not.toContain('Toughness')
  })

  it('words an effect from another stat', () => {
    expect(effectText({ target: 'attackPower', value: 75, from: 'strength' } as never)).toBe('+75% of strength as attackPower')
  })
})
