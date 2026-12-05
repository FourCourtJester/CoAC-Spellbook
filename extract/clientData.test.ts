import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { ClientData, formatDuration, formatSpellText } from './clientData.ts'
import { SECTION_BREAK } from '../../src/data/gameText.ts'
import { floatBits, makeDbc } from './testDbc.ts'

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

describe('enchant spells', () => {
  // Spell 10 enchants bracers with enchantment 5; its equip spell 11 gives 15 at level 70, 0.2 a level.
  const dir = mkdtempSync(join(tmpdir(), 'client-'))
  const spells: Record<number, number | string>[] = [
    { 0: 10, 68: 4, 69: 0x1e, 70: 1 << 9, 71: 53, 110: 5, 52: 700, 60: 2, 136: 'Enchant Bracer - Hit', 170: 'Increases hit rating by $11S1.' },
    { 0: 11, 39: 70, 71: 6, 95: 189, 110: 1 << 5, 74: 1, 80: 14, 77: floatBits(0.2), 136: 'Hit' },
    // "+9 Spirit": 5 at level 30 and 0.1333 a level to 60, which as a float comes to 3.999.
    { 0: 12, 37: 60, 38: 30, 39: 30, 71: 6, 95: 29, 110: 4, 74: 1, 80: 4, 77: floatBits(0.1333), 136: 'Spirit' },
  ]
  writeFileSync(join(dir, 'Spell.dbc'), makeDbc(234, spells))
  writeFileSync(join(dir, 'SpellItemEnchantment.dbc'), makeDbc(38, [{ 0: 5, 2: 3, 11: 11, 14: '+15 Hit Rating', 35: 333, 36: 250, 37: 40 }]))
  for (const name of ['ItemRandomProperties', 'ItemSet']) writeFileSync(join(dir, `${name}.dbc`), makeDbc(2, []))
  writeFileSync(join(dir, 'SkillLineAbility.dbc'), makeDbc(14, [{ 0: 1, 1: 333, 2: 10 }]))
  const client = new ClientData(dir)

  it('finds the spells that enchant items, with what they take and cost', () => {
    expect(client.enchantSpells()).toEqual([
      { spell: 10, enchantment: 5, itemClass: 4, itemSubClassMask: 0x1e, inventoryTypeMask: 1 << 9, skillLine: 333, reagents: [{ id: 700, count: 2 }] },
    ])
    expect(client.enchantmentEffects(5)).toEqual({
      name: '+15 Hit Rating',
      effects: [{ type: 3, amount: 0, arg: 11 }],
      requiredSkill: 333,
      requiredSkillRank: 250,
      requiredLevel: 40,
    })
  })

  it('reads a variable in capitals as in lower case', () => {
    expect(client.spellText(10)).toBe('Increases hit rating by 15.')
  })

  it("scales a spell's values with the level only when asked", () => {
    expect(client.spellEffects(11)[0]?.value).toBe(15)
    expect(client.spellEffects(11, 70)[0]?.value).toBe(15)
    expect(client.spellEffects(11, 60)[0]?.value).toBe(13)
  })

  it('counts a level-scaled value a hair under a whole number as that number', () => {
    expect(client.spellEffects(12, 60)[0]?.value).toBe(9)
    expect(client.spellEffects(12, 45)[0]?.value).toBe(7)
  })
})

describe('linked spell tooltips', () => {
  // Spell 20 links spell 21's tooltip (twice, as `~` pairs do) and its own; 22 links one that isn't there.
  const dir = mkdtempSync(join(tmpdir(), 'client-'))
  const spells: Record<number, number | string>[] = [
    { 0: 20, 136: 'Infused', 170: 'Healing may apply |cFFFFFFFFInfused With Power|r.@s:21:0@~@s:21:-1@@s:20:0@' },
    { 0: 21, 136: 'Infused With Power', 170: 'Increases critical strike chance by 5%.\r\n\r\nDoes not stack.' },
    { 0: 22, 136: 'Lonely', 170: 'Teaches you a spell.@s:99:@' },
  ]
  writeFileSync(join(dir, 'Spell.dbc'), makeDbc(234, spells))
  writeFileSync(join(dir, 'SpellItemEnchantment.dbc'), makeDbc(38, []))
  for (const name of ['ItemRandomProperties', 'ItemSet']) writeFileSync(join(dir, `${name}.dbc`), makeDbc(2, []))
  writeFileSync(join(dir, 'SkillLineAbility.dbc'), makeDbc(14, []))
  const client = new ClientData(dir)

  it("adds a linked spell's name and text after the spell's own, as the game draws it", () => {
    expect(client.spellText(20)).toBe(
      `Healing may apply |cFFFFFFFFInfused With Power|r.${SECTION_BREAK}|cFFFFFFFFInfused With Power|r\nIncreases critical strike chance by 5%. Does not stack.`,
    )
  })

  it('leaves out a linked spell the data lacks', () => {
    expect(client.spellText(22)).toBe('Teaches you a spell.')
  })
})
