import { describe, expect, it } from 'vitest'
import type { ClientData } from './clientData.ts'
import { consumableEffects, readSpellGroups } from './consumables.ts'
import type { Row, TableSource } from './dumpArchive.ts'

type Effect = { effect: number; aura?: number; misc?: number; miscB?: number; value?: number; triggerSpell?: number }
type Req = { passive: boolean; stances: number; itemClass: number; itemSubClassMask: number }

/** A client with just the spells and enchantments a test names. */
function fakeClient(
  spells: Record<number, Effect[]>,
  reqs: Record<number, Partial<Req>> = {},
  enchants: Record<number, { type: number; amount: number; arg: number }[]> = {},
  names: Record<number, string> = {},
): ClientData {
  return {
    spellName: (id: number) => names[id],
    spellEffects: (id: number) =>
      (spells[id] ?? []).map((e) => ({ aura: 0, misc: 0, miscB: 0, value: 0, triggerSpell: 0, target: 0, ...e })),
    spellRequirements: (id: number) =>
      spells[id] ? { passive: false, stances: 0, itemClass: -1, itemSubClassMask: 0, ...reqs[id] } : undefined,
    enchantmentEffects: (id: number) =>
      enchants[id] ? { name: '', effects: enchants[id]!, requiredSkill: 0, requiredSkillRank: 0, requiredLevel: 0 } : undefined,
    spellStat: () => undefined,
  } as unknown as ClientData
}

const item = (subclass: number, spell: number): Row => ({ class: '0', subclass: String(subclass), spellid_1: String(spell) })
/** Apply an aura: SPELL_AURA_MOD_STAT (29) of `stat` by `value`. */
const statAura = (stat: number, value: number): Effect => ({ effect: 6, aura: 29, misc: stat, value })

describe('consumables', () => {
  it('reads spell groups, skipping nested groups', async () => {
    const rows = [
      { id: '1', spell_id: '100' },
      { id: '2', spell_id: '100' },
      { id: '1001', spell_id: '300' },
      { id: '1', spell_id: '-5' },
    ]
    const archive = {
      has: (t: string) => t === 'spell_group',
      readTable: async (_t: string, onRow: (r: Row) => void) => {
        rows.forEach(onRow)
        return { columns: ['id', 'spell_id'], rows: rows.length }
      },
    } as unknown as TableSource
    const groups = await readSpellGroups(archive)
    expect(groups.get(100)).toEqual([1, 2])
    expect(groups.get(300)).toEqual([1001])
    expect(groups.has(-5)).toBe(false)
    expect((await readSpellGroups({ has: () => false } as unknown as TableSource)).size).toBe(0)
  })

  it('sorts elixirs into battle, guardian and flask by their spell groups', () => {
    const client = fakeClient({ 10: [statAura(0, 25)], 11: [statAura(2, 10)], 12: [statAura(3, 30)], 13: [statAura(4, 5)] })
    const groups = new Map([
      [10, [1]],
      [11, [2]],
      [12, [1, 2]],
    ])
    expect(consumableEffects(client, groups, item(2, 10), 60)).toEqual({
      kind: 'battleElixir',
      spell: 10,
      effects: [{ target: 'strength', value: 25 }],
    })
    expect(consumableEffects(client, groups, item(2, 11), 60)?.kind).toBe('guardianElixir')
    expect(consumableEffects(client, groups, item(2, 12), 60)?.kind).toBe('flask')
    // A flask item in no group is still a flask; an elixir in none isn't offered.
    expect(consumableEffects(client, groups, item(3, 13), 60)?.kind).toBe('flask')
    expect(consumableEffects(client, groups, item(2, 13), 60)).toBeUndefined()
  })

  it("follows food to its Well Fed buff and takes that buff's stats", () => {
    const client = fakeClient({
      // Eating: regen while seated, then the Well Fed trigger.
      20: [{ effect: 6, aura: 84, value: 50 }, { effect: 64, triggerSpell: 21 }],
      21: [statAura(2, 12), statAura(4, 12)],
      // Food without a Well Fed buff.
      22: [{ effect: 6, aura: 84, value: 50 }],
    })
    const groups = new Map([[21, [1001]]])
    expect(consumableEffects(client, groups, item(5, 20), 60)).toEqual({
      kind: 'food',
      spell: 21,
      effects: [
        { target: 'stamina', value: 12 },
        { target: 'spirit', value: 12 },
      ],
    })
    expect(consumableEffects(client, groups, item(5, 22), 60)).toBeUndefined()
  })

  it("finds the buff of CoAC's own foods, which the Well Fed group doesn't list", () => {
    const eating: Effect = { effect: 6, aura: 84, value: 50 }
    const periodic = (triggerSpell: number): Effect => ({ effect: 6, aura: 23, triggerSpell })
    const client = fakeClient(
      {
        // A buff eating leads to, one the food gives at once, and one that only regenerates.
        900001: [eating, periodic(900002)],
        900002: [statAura(2, 40)],
        900003: [eating, statAura(0, 30)],
        900004: [eating, periodic(900005)],
        900005: [eating],
        // Just food: health while seated, directly or through another spell.
        900006: [eating, periodic(900007)],
        900007: [eating],
        // A stock food whose buff the group leaves out stays out.
        50: [eating, { effect: 64, triggerSpell: 51 }],
        51: [statAura(2, 12)],
      },
      {},
      {},
      { 900005: 'Well Fed', 900007: 'Food' },
    )
    const food = (spell: number) => consumableEffects(client, new Map(), item(5, spell), 60)
    expect(food(900001)).toEqual({ kind: 'food', spell: 900002, effects: [{ target: 'stamina', value: 40 }] })
    expect(food(900003)?.spell).toBe(900003)
    expect(food(900004)?.spell).toBe(900005)
    expect(food(900006)).toBeUndefined()
    expect(food(50)).toBeUndefined()
  })

  it('keeps weapon oils with the weapons they fit, not lures or armor kits', () => {
    const enchant = (misc: number): Effect => ({ effect: 54, misc })
    const client = fakeClient(
      { 30: [enchant(1)], 31: [enchant(1)], 32: [enchant(1)], 33: [enchant(1)], 34: [enchant(2)] },
      {
        30: { itemClass: 2 },
        31: { itemClass: 2, itemSubClassMask: (1 << 7) | (1 << 8) },
        32: { itemClass: 2, itemSubClassMask: 1 << 20 },
        33: { itemClass: 4 },
        34: { itemClass: -1 },
      },
      // Spell power (45) and crit rating (32); a weapon damage bonus (type 2) only.
      { 1: [{ type: 5, amount: 36, arg: 45 }, { type: 5, amount: 14, arg: 32 }], 2: [{ type: 2, amount: 8, arg: 0 }] },
    )
    const groups = new Map<number, number[]>()
    expect(consumableEffects(client, groups, item(8, 30), 60)).toEqual({
      kind: 'weapon',
      spell: 30,
      enchantment: 1,
      effects: [
        { target: 'spellPower', value: 36 },
        { target: 'critRating', value: 14 },
      ],
    })
    expect(consumableEffects(client, groups, item(8, 31), 60)?.weapons).toBe(0x180)
    expect(consumableEffects(client, groups, item(8, 32), 60)).toBeUndefined()
    expect(consumableEffects(client, groups, item(8, 33), 60)).toBeUndefined()
    // No item class named: any weapon, but a damage bonus alone isn't a stat.
    expect(consumableEffects(client, groups, item(8, 34), 60)).toBeUndefined()
  })

  it("keeps a coating only one class makes for its chance on hit, not other classes' poisons", () => {
    const client = fakeClient(
      { 40: [{ effect: 54, misc: 3 }] },
      { 40: { itemClass: 2 } },
      // Chance on hit (type 1): cast spell 570244.
      { 3: [{ type: 1, amount: 0, arg: 570244 }] },
    )
    const groups = new Map<number, number[]>()
    // A Ranger's Weapon Craft: a trade good only Rangers may use.
    const coating: Row = { class: '7', subclass: '15', spellid_1: '40', AllowableClass: '1048576' }
    expect(consumableEffects(client, groups, coating, 60)).toEqual({ kind: 'weapon', spell: 40, effects: [], enchantment: 3 })
    // A Rogue's poison (every class but some) or an oil anyone may use: no stats, so left out.
    expect(consumableEffects(client, groups, { ...coating, AllowableClass: '-1528' }, 60)).toBeUndefined()
    expect(consumableEffects(client, groups, { ...item(8, 40), AllowableClass: '-1' }, 60)).toBeUndefined()
    // A trade good is only ever a coating.
    expect(consumableEffects(fakeClient({ 41: [statAura(0, 25)] }), groups, { class: '7', subclass: '2', spellid_1: '41' }, 60)).toBeUndefined()
  })
})
