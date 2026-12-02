import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import type { ClientData } from './clientData.ts'
import { effectToStats, readTalents } from './talents.ts'

/** A DBC file of `fields` columns: numbers as they are, strings into the string block. */
function makeDbc(fields: number, rows: Record<number, number | string>[]): Buffer {
  const strings = ['']
  let size = 1
  const offsets = new Map<string, number>()
  const offset = (s: string) => {
    if (!s) return 0
    if (!offsets.has(s)) {
      offsets.set(s, size)
      strings.push(s)
      size += Buffer.byteLength(s) + 1
    }
    return offsets.get(s)!
  }
  const body = Buffer.alloc(rows.length * fields * 4)
  rows.forEach((row, r) => {
    for (let f = 0; f < fields; f++) {
      const v = row[f] ?? 0
      body.writeInt32LE(typeof v === 'string' ? offset(v) : v, (r * fields + f) * 4)
    }
  })
  const block = Buffer.from(strings.map((s) => s + '\0').join(''))
  const header = Buffer.alloc(20)
  header.write('WDBC', 0)
  header.writeUInt32LE(rows.length, 4)
  header.writeUInt32LE(fields, 8)
  header.writeUInt32LE(fields * 4, 12)
  header.writeUInt32LE(block.length, 16)
  return Buffer.concat([header, body, block])
}

const noReq = { passive: true, stances: 0, itemClass: -1, itemSubClassMask: 0 }

describe('talent effects', () => {
  it('turns stat auras into planner stats', () => {
    expect(effectToStats(29, 0, 10, noReq)).toEqual([{ target: 'strength', value: 10 }])
    expect(effectToStats(137, -1, 5, noReq)).toEqual([{ target: 'allStats', value: 5, percent: true }])
    expect(effectToStats(52, 0, 3, noReq)).toEqual([{ target: 'critMelee', value: 3 }])
    expect(effectToStats(333, 0, 2, noReq)).toEqual([
      { target: 'hitMelee', value: 2 },
      { target: 'hitSpell', value: 2 },
    ])
    expect(effectToStats(142, 1, 10, noReq)).toEqual([{ target: 'armor', value: 10, percent: true }])
    expect(effectToStats(30, 95, 15, noReq)).toEqual([{ target: 'defense', value: 15 }])
    // Hit rating for melee, ranged and spells is plain hit rating.
    expect(effectToStats(189, (1 << 5) | (1 << 6) | (1 << 7), 20, noReq)).toEqual([{ target: 'hitRating', value: 20 }])
  })

  it('lists but does not count bonuses needing a form, a weapon type or one school', () => {
    expect(effectToStats(52, 0, 3, { ...noReq, stances: 1 })[0]?.notCounted).toBe('form')
    expect(effectToStats(52, 0, 3, { stances: 0, itemClass: 2, itemSubClassMask: 1 << 7 })[0]?.notCounted).toBe('weapon')
    expect(effectToStats(52, 0, 3, { stances: 0, itemClass: 2, itemSubClassMask: -1 })[0]?.notCounted).toBeUndefined()
    expect(effectToStats(71, 4, 3, noReq)[0]?.notCounted).toBe('school')
    expect(effectToStats(268, 0, 10, noReq)).toEqual([{ target: 'other', value: 10, notCounted: 'unmodelled' }])
    expect(effectToStats(4, 0, 10, noReq)).toEqual([])
    expect(effectToStats(52, 0, 20, { ...noReq, passive: false })[0]?.notCounted).toBe('active')
    expect(effectToStats(29, 0, 0, noReq)).toEqual([])
  })
})

describe('readTalents', () => {
  it('reads each class tree and spec tree, keeping talents that change stats', () => {
    const dir = mkdtempSync(join(tmpdir(), 'talents-'))
    const write = (name: string, fields: number, rows: Record<number, number | string>[]) =>
      writeFileSync(join(dir, `${name}.dbc`), makeDbc(fields, rows))
    write('ChrClasses', 60, [{ 0: 12, 55: 'BARBARIAN' }])
    write('ChrSpecs', 65, [{ 0: 40, 1: 'BARBARIAN', 2: 'BRUTE', 28: 1002 }])
    write('CharacterAdvancementClassTypes', 5, [{ 0: 7, 2: 12, 4: 1 }])
    write('CharacterAdvancementTabTypes', 2, [
      { 0: 87, 1: 'Class' },
      { 0: 90, 1: 'Brute' },
    ])
    write('CharacterAdvancement', 74, [
      // Class tree: two ranks of +1% crit.
      { 0: 1001, 1: 'Talent', 5: 501, 6: 502, 14: 1, 26: 10, 32: 7, 33: 87 },
      // Brute: its identity passive, +10% stamina (free, in a group, but granted with the spec).
      { 0: 1002, 1: 'Talent', 5: 503, 26: 10, 29: 5, 32: 7, 33: 90 },
      // Brute's track: a free choice of two at level 20, one with a stat effect and one without.
      { 0: 1005, 1: 'Talent', 5: 505, 26: 20, 29: 3, 32: 7, 33: 90 },
      { 0: 1006, 1: 'Talent', 5: 504, 26: 20, 29: 3, 32: 7, 33: 90 },
      // A free choice where no option changes stats: left out.
      { 0: 1007, 1: 'Talent', 5: 504, 26: 30, 29: 4, 32: 7, 33: 90 },
      { 0: 1008, 1: 'Talent', 5: 504, 26: 30, 29: 4, 32: 7, 33: 90 },
      // No stat effect: left out.
      { 0: 1003, 1: 'Talent', 5: 504, 14: 1, 26: 10, 32: 7, 33: 87 },
      // Above the level cap: left out.
      { 0: 1004, 1: 'Talent', 5: 501, 14: 1, 26: 70, 32: 7, 33: 87 },
    ])
    const effects: Record<number, { effect: number; aura: number; misc: number; value: number; triggerSpell: number }[]> = {
      501: [{ effect: 6, aura: 52, misc: 0, value: 1, triggerSpell: 0 }],
      502: [{ effect: 6, aura: 52, misc: 0, value: 2, triggerSpell: 0 }],
      503: [{ effect: 6, aura: 137, misc: 2, value: 10, triggerSpell: 0 }],
      504: [{ effect: 6, aura: 4, misc: 0, value: 1, triggerSpell: 0 }],
      505: [{ effect: 6, aura: 333, misc: 0, value: 1, triggerSpell: 0 }],
    }
    const client = {
      hasSpell: (id: number) => id in effects,
      spellName: (id: number) => ({ 501: 'Savagery', 502: 'Savagery', 503: 'Thick Hide', 504: 'Dummy', 505: 'Presence' })[id],
      spellText: (id: number) => `text ${id}`,
      spellIcon: (id: number) => (id === 501 ? 'Ability_Savagery' : undefined),
      spellEffects: (id: number) => effects[id] ?? [],
      spellRequirements: () => noReq,
    } as unknown as ClientData
    const talents = readTalents(dir, client, 60).get(12)!
    expect(talents.map((t) => t.name)).toEqual(['Savagery', 'Dummy', 'Presence', 'Thick Hide'])
    expect(talents[0]).toEqual({
      id: 1001,
      name: 'Savagery',
      icon: 'Ability_Savagery',
      ranks: [
        { spell: 501, text: 'text 501', effects: [{ target: 'critMelee', value: 1 }] },
        { spell: 502, text: 'text 502', effects: [{ target: 'critMelee', value: 2 }] },
      ],
    })
    expect(talents.find((t) => t.id === 1002)).toMatchObject({ spec: 40, automatic: true })
    expect(talents.find((t) => t.id === 1002)?.choiceGroup).toBeUndefined()
    expect(talents.find((t) => t.id === 1005)).toMatchObject({ choiceGroup: 3, level: 20 })
    expect(talents.find((t) => t.id === 1005)?.automatic).toBeUndefined()
    // The option without a stat effect stays, so the choice shows whole.
    expect(talents.find((t) => t.id === 1006)).toMatchObject({ choiceGroup: 3, ranks: [{ effects: [] }] })
  })

  it('is empty without the catalog', () => {
    expect(readTalents(mkdtempSync(join(tmpdir(), 'none-')), {} as ClientData, 60).size).toBe(0)
  })
})
