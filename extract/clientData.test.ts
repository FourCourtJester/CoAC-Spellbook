import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { ClientData, formatDuration, formatSpellText, parseDescriptionVariables } from './clientData.ts'
import { SECTION_BREAK } from '../schema/gameText.ts'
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

const PLACEHOLDER = 'If you are reading this you need to update via the launcher and try to clear your cache.'

describe('formatSpellText formulas', () => {
  // m1 = 100, a 4 sec duration ticking every second, up to 3 targets.
  const value = (_id: number | undefined, token: string, _index: number, inFormula: boolean) =>
    ({ m: 100, i: 3, d: inFormula ? 4 : '4 sec', t: inFormula ? 1000 : 1 })[token.toLowerCase() as 'm']

  it('reads every stat a formula can scale with, in either case', () => {
    expect(formatSpellText('Deals ${$m1+0+$sps*0.6+$RAP*.2} Shadow damage.', value)).toBe(
      'Deals 100 (+60% of Shadow spell power, +20% of ranged attack power) Shadow damage.',
    )
    expect(formatSpellText('Absorbs ${$STA*3+$int*3+$BH*.5} damage.', value)).toBe(
      'Absorbs 0 (+300% of Stamina, +300% of Intellect, +50% of bonus healing) damage.',
    )
  })

  it('tells a stat from a variable that starts the same way', () => {
    expect(formatSpellText('Hits up to $i enemies.', value)).toBe('Hits up to 3 enemies.')
  })

  it('counts ticks with the duration in seconds and the period in milliseconds', () => {
    expect(formatSpellText('Restores ${($d*1000/$T1)*($m1+$AP*0.05)} health over $d, every $t1 sec.', value)).toBe(
      'Restores 400 (+20% of attack power) health over 4 sec, every 1 sec.',
    )
  })

  it('shows both sides of a choice between stats', () => {
    expect(formatSpellText('Deals ${$cond($gt($spfr, $spn), $m1+0+$spfr*0.571, $m1+0+$spn*0.871)} Frost damage.', value)).toBe(
      'Deals 100 (+57.1% of Frost spell power, or +87.1% of Nature spell power when Nature spell power is higher) Frost damage.',
    )
  })

  it('mends formulas the client forgives', () => {
    // A stray ")", a stat straight after a value, and a number ending in a point.
    expect(formatSpellText('Deals ${$m1+$AP*0.1)*2} damage.', value)).toBe('Deals 200 (+20% of attack power) damage.')
    expect(formatSpellText('Deals ${($m1)$spfi*0.12} damage.', value)).toBe('Deals 100 (+12% of Fire spell power) damage.')
    expect(formatSpellText('Deals ${$m1*.5.} damage.', value)).toBe('Deals 50 damage.')
    expect(formatSpellText('Absorbs ${$POWER1*0.1} damage.', value)).toBe('Absorbs 0 (+10% of maximum mana) damage.')
  })

  it('reads a duration divided by 1000 as seconds', () => {
    expect(formatSpellText('Lasts $/1000;d.', value)).toBe('Lasts 4 sec.')
  })

  it("shows a stat's share of a value it can't work out", () => {
    expect(formatSpellText('Deals ${$m3*$<scalingbp>+$RAP*0.15} damage.', value)).toBe(
      'Deals ? (+15% of ranged attack power) damage.',
    )
    expect(formatSpellText('Deals ${$<mult>*$SP} damage.', value)).toBe('Deals ? damage.')
    expect(formatSpellText('Deals ${$m1*$<scalingbp>} damage.', value)).toBe('Deals ? damage.')
  })
})

describe('description variables', () => {
  const value = (_id: number | undefined, token: string) => ({ m: 100 })[token.toLowerCase() as 'm']
  const variables = parseDescriptionVariables('$scalingbp=${$m1/50}\r\n$mult=$<scalingbp>*3\r\n$bonus=$m1+$AP*0.1')

  it('reads one named formula a line', () => {
    expect(variables).toEqual({ scalingbp: '${$m1/50}', mult: '$<scalingbp>*3', bonus: '$m1+$AP*0.1' })
  })

  it('fills in a named value, in a formula or out of one', () => {
    expect(formatSpellText('Deals ${$m1*$<scalingbp>+$RAP*0.15} damage.', value, undefined, variables)).toBe(
      'Deals 200 (+15% of ranged attack power) damage.',
    )
    expect(formatSpellText('Deals $<bonus> damage, $<mult> times.', value, undefined, variables)).toBe(
      'Deals 100 (+10% of attack power) damage, 6 times.',
    )
  })

  it("reads a branch on a known spell as not known, as the client's own data has them", () => {
    const client = parseDescriptionVariables(
      '$funny=$?s48165[${$m1/10}.5]?a66109[${13}][${($m1*3)+17}]\r\n$maybe=$?s48165[${1}.5][${$m1*4/$<funny>}.2]\r\n$storm=${0.14*$AP*$<maybe>}\r\n\r\n',
    )
    expect(formatSpellText('Deals $<funny>, $<maybe> and $<storm> damage.', value, undefined, client)).toBe(
      'Deals 317, 1.26 and 0 (+17.67% of attack power) damage.',
    )
  })

  it('marks a named value the data lacks', () => {
    expect(formatSpellText('Deals $<missing> damage.', value, undefined, variables)).toBe('Deals ? damage.')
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
    // Incinerator: -30 at spell level 20 and base level 30, half a point less a level.
    { 0: 13, 38: 30, 39: 20, 71: 6, 95: 123, 74: 1, 80: -31, 77: floatBits(-0.5), 136: 'Incinerator', 170: 'Spell penetration ${$abs($ppl1)}.' },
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
    // $11S1 is $11s1, at the planner's level 60: 15 less 0.2 for each of 10 levels.
    expect(client.spellText(10)).toBe('Increases hit rating by 13.')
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

  it('counts the levels from the base level when it is above the spell level, as the server does', () => {
    // 30 levels from base level 30 to 60, not 40 from spell level 20: -30 - 15 = -45.
    expect(client.spellEffects(13, 60)[0]?.value).toBe(-45)
    expect(client.spellEffects(13, 30)[0]?.value).toBe(-30)
    expect(client.spellText(13)).toBe('Spell penetration 15.')
  })
})

describe('spell text values at the level', () => {
  const dir = mkdtempSync(join(tmpdir(), 'client-'))
  const spells: Record<number, number | string>[] = [
    // Protector's Hand: 390 Armor at spell level 30 and 25 a level, 1140 at 60, as the server gives it.
    { 0: 30, 38: 30, 39: 30, 71: 6, 95: 22, 74: 1, 80: 389, 77: floatBits(25), 136: 'Armor', 170: 'Increases Armor by $s1.' },
    // Weakening Venom adds its scaling itself, and negates the debuff's two negative values.
    { 0: 31, 38: 12, 39: 12, 71: 6, 95: 99, 74: 1, 80: -24, 77: floatBits(-4.4), 136: 'Venom', 170: 'Reduces attack power by ${-($m1+$ppl1)}.' },
    // Gutpiercer: ${-($m1+0)} of a -20 is 20.
    { 0: 32, 71: 6, 95: 22, 74: 1, 80: -21, 136: 'Curse', 170: 'Reduces resistances by ${-($m1+0)}.' },
    // A cooldown cut of -2 sec reads 2, as Blizzard's own tooltips show it.
    { 0: 33, 71: 6, 95: 107, 74: 1, 80: -2001, 136: 'Quick', 170: 'Reduces the cooldown by ${$m1/1000} sec.' },
    // Legionfel Pact: 0.66 a level for 59 levels is 38.94, which the server truncates to 38.
    { 0: 34, 37: 60, 38: 1, 39: 1, 71: 6, 95: 22, 74: 1, 80: -1, 77: floatBits(0.66), 136: 'Pact', 170: 'Fire resistance by $ppl1.' },
    // Forbidden Ritual: 225 to 237 at spell level 17, 5 a level to 22, as a range.
    { 0: 35, 37: 22, 38: 17, 39: 17, 71: 6, 95: 69, 74: 12, 80: 224, 77: floatBits(5), 136: 'Ritual', 170: 'Absorbs $s1 damage.' },
    // The launcher's placeholder for a description, with and without a buff text; and a buff's value.
    { 0: 36, 71: 65, 95: 87, 74: 1, 80: -6, 136: 'Abyssal Aura', 170: PLACEHOLDER, 187: 'Reduces all damage taken by ${$w1}%.' },
    { 0: 37, 71: 6, 95: 4, 74: 1, 80: 0, 136: 'Fueling the Fire', 170: PLACEHOLDER },
    { 0: 38, 71: 6, 95: 69, 74: 1, 80: -1, 136: 'Kiss', 170: 'Absorbs ${$w1} damage.', 187: 'Absorbing.' },
    // Another spell's description, on Jungle Idol.
    { 0: 505212, 71: 65, 95: 143, 74: 1, 80: 59, 136: 'Jungle Idol', 170: 'Critical damage increased by $s1%.', 187: 'Nature Resistance increased by ${$w1}.' },
  ]
  writeFileSync(join(dir, 'Spell.dbc'), makeDbc(234, spells))
  for (const name of ['SpellItemEnchantment', 'ItemRandomProperties', 'ItemSet', 'SkillLineAbility']) writeFileSync(join(dir, `${name}.dbc`), makeDbc(2, []))
  const client = new ClientData(dir)

  it('shows values with their per-level scaling, as the server applies it', () => {
    expect(client.spellText(30)).toBe('Increases Armor by 1140.')
    expect(client.spellEffects(30, 60)[0]?.value).toBe(1140)
    expect(client.spellText(35)).toBe('Absorbs 250 to 261 damage.')
  })

  it("uses the buff's text for a description that is a placeholder or another spell's", () => {
    expect(client.spellText(36)).toBe('Reduces all damage taken by 5%.')
    expect(client.spellText(37)).toBe('Fueling the Fire')
    expect(client.spellText(505212)).toBe('Nature Resistance increased by 60.')
  })

  it("marks an aura's value the data leaves at 0", () => {
    expect(client.spellText(38)).toBe('Absorbs ? damage.')
  })

  it("doesn't scale the values of a text that adds the scaling itself", () => {
    // -23 and -211 (4.4 for 48 levels, truncated), negated.
    expect(client.spellText(31)).toBe('Reduces attack power by 234.')
    expect(client.spellEffects(31, 60)[0]?.value).toBe(-234)
  })

  it('keeps the sign of values in a formula and shows the result without it', () => {
    expect(client.spellText(32)).toBe('Reduces resistances by 20.')
    expect(client.spellText(33)).toBe('Reduces the cooldown by 2 sec.')
  })

  it('truncates the per-level scaling as the server does', () => {
    expect(client.spellText(34)).toBe('Fire resistance by 38.')
    expect(client.spellEffects(34, 60)[0]?.value).toBe(38)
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

describe('named values from SpellDescriptionVariables.dbc', () => {
  // Spell 30 (s1 = 50) names row 7, which defines $scalingbp as twice its s1.
  const dir = mkdtempSync(join(tmpdir(), 'client-'))
  writeFileSync(join(dir, 'Spell.dbc'), makeDbc(234, [{ 0: 30, 80: 49, 136: 'Named', 170: 'Deals ${$<scalingbp>+$SP*0.5} damage.', 232: 7 }]))
  writeFileSync(join(dir, 'SpellDescriptionVariables.dbc'), makeDbc(2, [{ 0: 7, 1: '$scalingbp=${$m1*2}' }]))
  writeFileSync(join(dir, 'SpellItemEnchantment.dbc'), makeDbc(38, []))
  for (const name of ['ItemRandomProperties', 'ItemSet']) writeFileSync(join(dir, `${name}.dbc`), makeDbc(2, []))
  writeFileSync(join(dir, 'SkillLineAbility.dbc'), makeDbc(14, []))

  it("uses the spell's row", () => {
    expect(new ClientData(dir).spellText(30)).toBe('Deals 100 (+50% of spell power) damage.')
  })
})

describe('ranges, combo points and ticks from the client', () => {
  // Spell 40: 4 sec (duration 5), 30 yd range (range 6), effect 1 a drink (aura 21) with no
  // period, 2.5 more per combo point.
  const dir = mkdtempSync(join(tmpdir(), 'client-'))
  writeFileSync(
    join(dir, 'Spell.dbc'),
    makeDbc(234, [{ 0: 40, 40: 5, 46: 6, 80: 9, 95: 21, 119: floatBits(2.5), 136: 'Drink', 170: 'Within $r yds, restores $o1 mana over $d, $b1 more per point.' }]),
  )
  writeFileSync(join(dir, 'SpellDuration.dbc'), makeDbc(4, [{ 0: 5, 1: 4000, 3: 4000 }]))
  writeFileSync(join(dir, 'SpellRange.dbc'), makeDbc(40, [{ 0: 6, 3: floatBits(30) }]))
  writeFileSync(join(dir, 'SpellItemEnchantment.dbc'), makeDbc(38, []))
  for (const name of ['ItemRandomProperties', 'ItemSet']) writeFileSync(join(dir, `${name}.dbc`), makeDbc(2, []))
  writeFileSync(join(dir, 'SkillLineAbility.dbc'), makeDbc(14, []))

  it('reads the range, the points per combo point, and ticks every second without a period', () => {
    expect(new ClientData(dir).spellText(40)).toBe('Within 30 yds, restores 40 mana over 4 sec, 2.5 more per point.')
  })

  it('totals eating and drinking as an amount every 5 sec', () => {
    // Spell 41: Food, 17 health every 5 sec (aura 84) for 18 sec, as Tough Jerky's 61.
    const food = mkdtempSync(join(tmpdir(), 'client-'))
    writeFileSync(join(food, 'Spell.dbc'), makeDbc(234, [{ 0: 41, 40: 7, 80: 16, 95: 84, 136: 'Food', 170: 'Restores $o1 health over $d.' }]))
    writeFileSync(join(food, 'SpellDuration.dbc'), makeDbc(4, [{ 0: 7, 1: 18000, 3: 18000 }]))
    writeFileSync(join(food, 'SpellItemEnchantment.dbc'), makeDbc(38, []))
    for (const name of ['ItemRandomProperties', 'ItemSet']) writeFileSync(join(food, `${name}.dbc`), makeDbc(2, []))
    writeFileSync(join(food, 'SkillLineAbility.dbc'), makeDbc(14, []))
    expect(new ClientData(food).spellText(41)).toBe('Restores 61 health over 18 sec.')
  })
})
