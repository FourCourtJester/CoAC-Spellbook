import { describe, expect, it } from 'vitest'
import type { ClientData, EnchantSpell } from './clientData.ts'
import { enchantEffects, enchantShownText, equipSpellStats, enchantsGear, enchantTarget, enchantText } from './enchants.ts'

type Effect = { type: number; amount: number; arg: number }
type SpellEffect = ReturnType<ClientData['spellEffects']>[number]

/** A client with just the enchantments and spells a test needs. */
function fakeClient(enchantments: Record<number, Effect[]>, spells: Record<number, (level?: number) => SpellEffect[]> = {}, named: Record<number, ReturnType<ClientData['spellStat']>> = {}): ClientData {
  return {
    enchantmentEffects: (id: number) =>
      enchantments[id] && { name: `Enchantment ${id}`, effects: enchantments[id], requiredSkill: 0, requiredSkillRank: 0, requiredLevel: 0 },
    spellStat: (id: number) => named[id],
    spellEffects: (id: number, level?: number) => spells[id]?.(level) ?? [],
  } as unknown as ClientData
}

const aura = (aura: number, misc: number, value: number): SpellEffect => ({ index: 0, effect: 6, aura, misc, miscB: 0, value, triggerSpell: 0, target: 1, period: 0 })

describe('enchant effects', () => {
  it('counts plain stats, armor and resistances, skipping zeros', () => {
    const client = fakeClient({
      1: [
        { type: 5, amount: 5, arg: 7 },
        { type: 5, amount: 0, arg: 3 },
      ],
      2: [{ type: 4, amount: 30, arg: 0 }],
      3: [{ type: 4, amount: 7, arg: 2 }],
    })
    expect(enchantEffects(client, 1, 60)).toEqual({ stats: { stamina: 5 } })
    expect(enchantEffects(client, 2, 60)).toEqual({ stats: {}, armor: 30 })
    expect(enchantEffects(client, 3, 60)).toEqual({ stats: {}, resistances: { fire: 7 } })
  })

  it('counts an equip spell by its name, or by its auras at the level', () => {
    const client = fakeClient(
      { 1: [{ type: 3, amount: 0, arg: 100 }], 2: [{ type: 3, amount: 0, arg: 200 }], 3: [{ type: 3, amount: 0, arg: 300 }] },
      // Stamina that grows with the level, and +All Stats.
      { 200: (level) => [aura(29, 2, level === 60 ? 13 : 15)], 300: () => [aura(29, -1, 3)] },
      { 100: { stat: 'attackPower', value: 30 } },
    )
    expect(enchantEffects(client, 1, 60)).toEqual({ stats: { attackPower: 30 } })
    expect(enchantEffects(client, 2, 60)).toEqual({ stats: { stamina: 13 } })
    expect(enchantEffects(client, 3, 60)?.stats).toEqual({ strength: 3, agility: 3, stamina: 3, intellect: 3, spirit: 3 })
  })

  it('lists what it cannot count: procs, weapon damage, unknown auras', () => {
    const client = fakeClient(
      { 1: [{ type: 1, amount: 0, arg: 20007 }], 2: [{ type: 2, amount: 3, arg: 0 }], 3: [{ type: 3, amount: 0, arg: 400 }] },
      { 400: () => [aura(9999, 0, 4)] },
    )
    expect(enchantEffects(client, 1, 60)).toEqual({ stats: {}, partial: true, spells: [20007], procs: { 20007: { weapon: true } } })
    expect(enchantEffects(client, 2, 60)).toEqual({ stats: {}, partial: true })
    expect(enchantEffects(client, 3, 60)).toEqual({ stats: {}, partial: true, spells: [400] })
    expect(enchantEffects(client, 4, 60)).toBeUndefined()
  })

  it('gives a chance-on-hit spell its rate: spell_enchant_proc_data first, then its own chance', () => {
    const client = fakeClient({ 1: [{ type: 1, amount: 0, arg: 20007 }], 2: [{ type: 1, amount: 15, arg: 7712 }] })
    expect(enchantEffects(client, 1, 60, { customChance: 0, ppm: 1 })?.procs).toEqual({ 20007: { ppm: 1 } })
    expect(enchantEffects(client, 2, 60)?.procs).toEqual({ 7712: { chance: 15 } })
    expect(enchantEffects(client, 2, 60, { customChance: 20, ppm: 0 })?.procs).toEqual({ 7712: { chance: 20 } })
  })
})

describe('enchant targets', () => {
  const spell = (itemClass: number, itemSubClassMask = 0, inventoryTypeMask = 0): EnchantSpell => ({
    spell: 1,
    enchantment: 1,
    itemClass,
    itemSubClassMask,
    inventoryTypeMask,
    reagents: [],
  })

  it('keeps gear enchants and leaves out upgrade kits and fishing line', () => {
    expect(enchantsGear(spell(4, 0x1f, 0x200))).toBe(true)
    expect(enchantsGear(spell(2, 0x2e5f3))).toBe(true)
    expect(enchantsGear(spell(-1))).toBe(false)
    expect(enchantsGear(spell(2, 1 << 20))).toBe(false)
  })

  it('keeps only the masks that narrow the target', () => {
    expect(enchantTarget(spell(4, 0x40))).toEqual({ itemClass: 4, subclassMask: 0x40 })
    expect(enchantTarget(spell(4, 0, 0x10000))).toEqual({ itemClass: 4, inventoryTypeMask: 0x10000 })
  })

  it('strips colour codes from the text', () => {
    expect(enchantText('|cff0066ff+3 Spirit|r')).toBe('+3 Spirit')
  })

  it('shows what the equip spell gives when the enchantment names another stat', () => {
    // Draconic Might: the enchantment says Agility, its spell (and recipe) Strength.
    expect(enchantShownText('+6 Agility', ['+5 Strength'])).toBe('+5 Strength')
    // The same stat with a note, or no stat line at all: the enchantment's own text.
    expect(enchantShownText('+5 Spirit', ['+5 Spirit(Scaling, 20)'])).toBe('+5 Spirit')
    expect(enchantShownText('|cff0066ff+3 Intellect|r', ['|cff0066ff+3 Intellect|r'])).toBe('+3 Intellect')
    expect(enchantShownText('+1 All Stats', ['Minor Stats'])).toBe('+1 All Stats')
    expect(enchantShownText('Crusader', ['Crusader QA aura'])).toBe('Crusader')
  })
})

describe('equip spell stats', () => {
  it('counts stats, armor and resistances, and flags what it cannot count', () => {
    const client = fakeClient(
      {},
      {
        // +10 Stamina and +20 Armor; +10 Fire Resistance; a proc.
        1: () => [aura(29, 2, 10), aura(22, 1, 20)],
        2: () => [aura(22, 4, 10)],
        3: () => [aura(42, 0, 5)],
      },
    )
    expect(equipSpellStats(client, 1, 60)).toEqual({ stats: { stamina: 10 }, armor: 20, counted: true })
    expect(equipSpellStats(client, 2, 60)).toEqual({ stats: {}, resistances: { fire: 10 }, counted: true })
    expect(equipSpellStats(client, 3, 60)).toEqual({ stats: {}, partial: true, counted: false })
  })
})
