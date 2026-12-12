import { describe, expect, it } from 'vitest'
import { petFamilySpells } from './petSpells.ts'

describe('petFamilySpells', () => {
  // Claw-like ranks at levels 48, 56 and 64; a passive; a level-1 scaling spell; others to skip.
  const spells: Record<number, { spellLevel?: number; attributes?: number }> = {
    1: { spellLevel: 48 },
    2: { spellLevel: 56 },
    3: { spellLevel: 64 },
    10: { attributes: 0x40 },
    11: { spellLevel: 1, attributes: 0x40 | 0x80 },
    12: {}, // level 0, not passive: neither store takes it
    13: { spellLevel: 20 }, // taught by the trainer, not learned with the skill
    14: { spellLevel: 10 }, // on another skill line
  }
  const row = (skillLine: number, spell: number, supercededBy = 0, acquireMethod = 2) => ({ skillLine, spell, supercededBy, acquireMethod })
  const abilities = [
    row(209, 1, 2),
    row(210, 1, 2),
    row(209, 2, 3),
    row(209, 3),
    row(270, 10),
    row(270, 11),
    row(270, 12),
    row(270, 13, 0, 1),
    row(999, 14),
    row(270, 404), // not in Spell.dbc
  ]

  it('takes the passives and the highest rank of each spell up to the level', () => {
    expect(petFamilySpells([209, 210, 270, 0], abilities, (id) => spells[id], 60)).toEqual([2, 10, 11])
  })

  it('takes the rank the level allows', () => {
    expect(petFamilySpells([209], abilities, (id) => spells[id], 50)).toEqual([1])
    expect(petFamilySpells([209], abilities, (id) => spells[id], 80)).toEqual([3])
  })
})
