import { describe, expect, it } from 'vitest'
import { formatDuration, formatSpellText } from './clientData.ts'

// Values for a fake spell 1 (s1 = 80, s2 = 5 to 10, h = 15) and another spell 2 (s1 = 300).
const lookup = (spellId: number | undefined, token: string, index: number) => {
  if ((spellId ?? 1) === 2) return token === 's' ? 300 : undefined
  if (token === 's') return index === 2 ? '5 to 10' : 80
  if (token === 'm') return 80
  if (token === 'h') return 15
  return undefined
}

describe('formatSpellText', () => {
  it('fills in plain variables', () => {
    expect(formatSpellText('Increases attack power by $s1 when fighting Undead.', lookup)).toBe(
      'Increases attack power by 80 when fighting Undead.',
    )
    expect(formatSpellText('$h% chance to deal $s2 damage.', lookup)).toBe('15% chance to deal 5 to 10 damage.')
  })

  it('reads variables from other spells', () => {
    expect(formatSpellText('Absorbs $2s1 damage.', lookup)).toBe('Absorbs 300 damage.')
  })

  it('evaluates arithmetic', () => {
    expect(formatSpellText('Regenerates ${$m1/10} mana.', lookup)).toBe('Regenerates 8 mana.')
    expect(formatSpellText('Lasts $/10;s1 sec.', lookup)).toBe('Lasts 8 sec.')
  })

  it('picks plural forms and marks unknown variables', () => {
    expect(formatSpellText('Grants $s1 $lcharge:charges; for $d.', lookup)).toBe('Grants 80 charges for ?.')
  })

  it('inlines another spell description', () => {
    expect(formatSpellText('Equip: $@spelldesc2', lookup, () => 'Deals damage.')).toBe('Equip: Deals damage.')
  })
})

describe('formatSpellText player scaling', () => {
  const scaled = (_spellId: number | undefined, token: string) =>
    ({ m: 100, ppl: 20, PL: 60, s: 100, d: '10 sec' })[token as 'm']

  it('evaluates per-level values, player level and functions', () => {
    expect(formatSpellText('Reduces damage by ${$abs($ppl1)}.', (_id, t) => (t === 'ppl' ? -20 : undefined))).toBe(
      'Reduces damage by 20.',
    )
    expect(formatSpellText('Restores ${$PL*4.9412} mana.', scaled)).toBe('Restores 296 mana.')
    expect(formatSpellText('Deals ${$max($m1,150)} damage.', scaled)).toBe('Deals 150 damage.')
  })

  it('shows scaling with spell and attack power as coefficients', () => {
    expect(formatSpellText('Deals ${$m1+$ppl1+0.3*$SP} Fire damage.', scaled)).toBe(
      'Deals 120 (+30% of spell power) Fire damage.',
    )
    expect(formatSpellText('Heals ${$m1+$SP*0.5+$AP*0.25} over $d.', scaled)).toBe(
      'Heals 100 (+50% of spell power, +25% of attack power) over 10 sec.',
    )
  })
})

describe('formatDuration', () => {
  it('uses the client tooltip style', () => {
    expect(formatDuration(15000)).toBe('15 sec')
    expect(formatDuration(120000)).toBe('2 min')
    expect(formatDuration(3600000)).toBe('1 hour')
  })
})
