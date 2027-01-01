import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import type { ClientData } from './clientData.ts'
import { DbcFile } from './dbc.ts'
import { auraLinks, debuffToStats, effectToStats, rankEffects, readTalentPoints, readTalents, treePosition, wieldOf } from './talents.ts'
import { makeDbc, treePositionFields, uintsAtByte } from './testDbc.ts'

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
    // A resistance aura that doesn't stack with its kind (Berserker Aura) is still resistance.
    expect(effectToStats(143, 16, 60, noReq)).toEqual([{ target: 'frostResistance', value: 60 }])
    expect(effectToStats(142, 1, 10, noReq)).toEqual([{ target: 'armor', value: 10, percent: true, base: true }])
    // Attack power from a share of Strength.
    expect(effectToStats(268, 0, 10, noReq)).toEqual([{ target: 'attackPower', value: 10, from: 'strength' }])
    expect(effectToStats(30, 95, 15, noReq)).toEqual([{ target: 'defense', value: 15 }])
    // Hit rating for melee, ranged and spells is plain hit rating.
    expect(effectToStats(189, (1 << 5) | (1 << 6) | (1 << 7), 20, noReq)).toEqual([{ target: 'hitRating', value: 20 }])
  })

  it('keeps the weapons a crit, hit or expertise bonus needs', () => {
    const swords = { stances: 0, itemClass: 2, itemSubClassMask: (1 << 7) | (1 << 8) }
    expect(effectToStats(240, 0, 3, swords)).toEqual([{ target: 'expertise', value: 3, weapons: 0x180 }])
    expect(effectToStats(52, 0, 1, swords)).toEqual([{ target: 'critMelee', value: 1, weapons: 0x180 }])
    expect(effectToStats(54, 0, 1, swords)).toEqual([{ target: 'hitMelee', value: 1, weapons: 0x180 }])
  })

  it('lists but does not count bonuses needing a form, a shield or one school', () => {
    expect(effectToStats(52, 0, 3, { ...noReq, stances: 1 })[0]?.notCounted).toBe('form')
    // Naming a form but working out of one too (SPELL_ATTR2_ALLOW_WHILE_NOT_SHAPESHIFTED): always on.
    expect(effectToStats(52, 0, 3, { ...noReq, stances: 1 << 27, allowUnshifted: true })[0]?.notCounted).toBeUndefined()
    expect(effectToStats(52, 0, 3, { stances: 0, itemClass: 4, itemSubClassMask: 1 << 6 })[0]?.notCounted).toBe('weapon')
    expect(effectToStats(52, 0, 3, { stances: 0, itemClass: 2, itemSubClassMask: -1 })[0]?.notCounted).toBeUndefined()
    expect(effectToStats(71, 4, 3, noReq)[0]?.notCounted).toBe('school')
    expect(effectToStats(4, 0, 10, noReq)).toEqual([])
    expect(effectToStats(52, 0, 20, { ...noReq, passive: false })[0]?.notCounted).toBe('active')
    expect(effectToStats(29, 0, 0, noReq)).toEqual([])
  })

  it('keeps a buff you cast as a conditional buff, health and armor included', () => {
    const cast = { ...noReq, passive: false }
    expect(effectToStats(133, 0, 10, cast)).toEqual([{ target: 'health', value: 10, percent: true, notCounted: 'active' }])
    expect(effectToStats(22, 1, 100, cast)).toEqual([{ target: 'armor', value: 100, notCounted: 'active' }])
    expect(effectToStats(133, 0, 10, noReq)).toEqual([{ target: 'health', value: 10, percent: true }])
  })

  it('says what shows the game it is up: the cast buff, or the forms', () => {
    expect(effectToStats(22, 1, 100, { ...noReq, passive: false }, 0, 77)).toEqual([{ target: 'armor', value: 100, notCounted: 'active', aura: 77 }])
    expect(effectToStats(52, 0, 3, { ...noReq, stances: (1 << 0) | (1 << 4) })).toEqual([
      { target: 'critMelee', value: 3, notCounted: 'form', forms: 0x11 },
    ])
  })

  it('leaves out what a cast spell does that is no buff: a penalty, a guaranteed crit or parry', () => {
    const cast = { ...noReq, passive: false }
    expect(effectToStats(138, 0, -20, cast)).toEqual([])
    expect(effectToStats(290, 0, 100, cast)).toEqual([])
    expect(effectToStats(47, 0, 100, cast)).toEqual([])
    expect(effectToStats(49, 0, 50, cast)).toEqual([{ target: 'dodge', value: 50, notCounted: 'active' }])
  })
})

describe('debuffs on enemies', () => {
  it('turns a better chance to hit or crit the enemy into a debuff the planner can count', () => {
    expect(debuffToStats(186, 126, 3)).toEqual([{ target: 'hitSpell', value: 3, debuff: true }])
    expect(debuffToStats(184, 0, 1)).toEqual([{ target: 'hitMelee', value: 1, debuff: true }])
    expect(debuffToStats(179, 126, 5)).toEqual([{ target: 'critSpell', value: 5, debuff: true }])
    expect(debuffToStats(197, 0, 3)).toEqual([
      { target: 'critMelee', value: 3, debuff: true },
      { target: 'critSpell', value: 3, debuff: true },
    ])
    expect(debuffToStats(197, 126, 3)).toEqual([{ target: 'critSpell', value: 3, debuff: true }])
    // Harder to hit is a defence, not a debuff; ranged hit isn't a planner stat.
    expect(debuffToStats(184, 0, -3)).toEqual([])
    expect(debuffToStats(185, 0, 3)).toEqual([])
  })

  it("follows a proc to the debuff it puts on the enemy and the buff it gives the character, at its most stacks", () => {
    type Effect = { effect: number; aura: number; misc: number; miscB: number; value: number; triggerSpell: number; target: number }
    const aura = (aura: number, misc: number, value: number, target = 1, triggerSpell = 0): Effect => ({
      effect: 6, aura, misc, miscB: 0, value, triggerSpell, target,
    })
    const effects: Record<number, Effect[]> = {
      // Earthmother's Precision: Seismic Crash procs +3% chance for spells to hit the enemy.
      1: [aura(42, 0, 0, 1, 2)],
      2: [aura(186, 126, 3, 6), aura(29, 0, 10, 1)],
      // A proc that crits more for the pet (on the pet, not an enemy): not a debuff.
      3: [aura(42, 0, 0, 1, 4)],
      4: [aura(187, 0, 30, 5)],
      // A cast spell that marks the enemy directly.
      5: [aura(179, 126, 5, 6)],
      // Parry Dance: a parry proc stacking five times, and a guaranteed crit that's no buff.
      6: [aura(42, 0, 0, 1, 7)],
      7: [aura(47, 0, 3, 1), aura(52, 0, 100, 1)],
      // A proc buffing the ally healed, not the character.
      8: [aura(231, 0, 0, 1, 9)],
      9: [aura(29, 0, 10, 21)],
    }
    const client = {
      spellEffects: (id: number) => effects[id] ?? [],
      spellRequirements: (id: number) => ({ ...noReq, passive: id !== 5 && id !== 2 && id !== 7 }),
      spellStacks: (id: number) => (id === 7 ? 5 : 1),
    } as unknown as ClientData
    expect(rankEffects(client, 1)).toEqual([
      { target: 'hitSpell', value: 3, debuff: true },
      { target: 'strength', value: 10, notCounted: 'proc', aura: 2 },
    ])
    expect(rankEffects(client, 3)).toEqual([])
    expect(rankEffects(client, 5)).toEqual([{ target: 'critSpell', value: 5, debuff: true }])
    expect(rankEffects(client, 6)).toEqual([{ target: 'parry', value: 15, notCounted: 'proc', stacks: 5, aura: 7 }])
    expect(rankEffects(client, 8)).toEqual([])
  })
})

describe('spells a server script adds to', () => {
  it("counts the Strength the server's script gives Focus, as much as its Stamina", () => {
    const pct = (misc: number, value: number) => ({ effect: 6, aura: 137, misc, miscB: 0, value, triggerSpell: 0, target: 1 })
    const client = {
      spellEffects: () => [pct(2, 10), pct(3, 10)],
      spellRequirements: () => ({ ...noReq, passive: true }),
    } as unknown as ClientData
    expect(rankEffects(client, 681477)).toEqual([
      { target: 'strength', value: 10, percent: true },
      { target: 'stamina', value: 10, percent: true },
      { target: 'intellect', value: 10, percent: true },
    ])
    expect(rankEffects(client, 1).map((e) => e.target)).toEqual(['stamina', 'intellect'])
  })
})

describe('wieldOf', () => {
  it('reads titan grip, dual wield and two-handers with a shield from the spells', () => {
    const effects: Record<number, number[]> = { 803798: [155], 707072: [155, 40, 6], 92089: [155], 803738: [6], 1: [6] }
    const client = { spellEffects: (id: number) => (effects[id] ?? []).map((effect) => ({ effect })) } as unknown as ClientData
    expect(wieldOf(client, [803798])).toEqual({ titanGrip: true })
    expect(wieldOf(client, [707072])).toEqual({ titanGrip: true, polearms: true, dualWield: true })
    expect(wieldOf(client, [92089])).toEqual({ titanGrip: true, polearms: true })
    expect(wieldOf(client, [803738])).toEqual({ shield: 1 << 5 })
    expect(wieldOf(client, [1])).toBeUndefined()
  })

  it("adds the weapons and armor a talent teaches (the server's TalentProficiencies)", () => {
    const client = { spellEffects: () => [] } as unknown as ClientData
    const taught = new Map([
      [803738, [199]], // Shieldlord's Strength: two-handed maces
      [802299, [200]], // Polearm Training: polearms
      [800132, [9116]], // Thane's Guard: shields
    ])
    expect(wieldOf(client, [803738], taught)).toEqual({ shield: 1 << 5, weapons: [5] })
    expect(wieldOf(client, [802299, 803832], taught)).toEqual({ shield: 1 << 6, weapons: [6] })
    expect(wieldOf(client, [800132], taught)).toEqual({ armor: [6] })
  })
})

describe('readTalents', () => {
  it('reads each class tree and spec tree whole, with costs, locks and what each needs first', () => {
    const dir = mkdtempSync(join(tmpdir(), 'talents-'))
    const write = (name: string, fields: number, rows: Record<number, number | string>[]) =>
      writeFileSync(join(dir, `${name}.dbc`), makeDbc(fields, rows))
    write('ChrClasses', 60, [{ 0: 12, 55: 'BARBARIAN' }])
    write('ChrSpecs', 65, [{ 0: 40, 1: 'BARBARIAN', 2: 'BRUTE', 24: 507, 28: 1002 }])
    write('CharacterAdvancementClassTypes', 5, [{ 0: 7, 2: 12, 4: 1 }])
    write('CharacterAdvancementTabTypes', 2, [
      { 0: 87, 1: 'Class' },
      { 0: 90, 1: 'Brute' },
    ])
    write('CharacterAdvancement', 74, [
      // Class tree: two ranks of +1% crit, a class point each.
      { 0: 1001, 1: 'Talent', 5: 501, 6: 502, 14: 1, 26: 10, 32: 7, 33: 87 },
      // Brute: its identity passive, +10% stamina (free, in a group, but granted with the spec,
      // needing nothing first).
      { 0: 1002, 1: 'Talent', 2: 1001, 5: 503, 26: 10, 29: 5, 32: 7, 33: 90 },
      // Brute's track: a free choice of two at level 20, one with a stat effect and one without.
      { 0: 1005, 1: 'Talent', 2: 1001, 5: 505, 26: 20, 29: 3, 32: 7, 33: 90 },
      { 0: 1006, 1: 'Talent', 5: 504, 26: 20, 29: 3, 32: 7, 33: 90 },
      { 0: 1007, 1: 'Talent', 5: 504, 26: 30, 29: 4, 32: 7, 33: 90 },
      { 0: 1008, 1: 'Talent', 5: 504, 26: 30, 29: 4, 32: 7, 33: 90 },
      // Titan grip, after Savagery, low in the tree (10 points spent in it first).
      { 0: 1009, 1: 'Talent', 2: 1001, 5: 506, 14: 1, 26: 10, 32: 7, 33: 87, 38: 10 },
      // No stat effect: kept all the same.
      { 0: 1003, 1: 'Talent', 5: 504, 14: 1, 26: 10, 32: 7, 33: 87 },
      // Brute's signature: the class tree talent with the spec's signature spell.
      { 0: 1010, 1: 'Talent', 5: 507, 14: 1, 26: 10, 32: 7, 33: 87 },
      // Above the level cap: left out, and so is what needs it.
      { 0: 1004, 1: 'Talent', 5: 501, 14: 1, 26: 70, 32: 7, 33: 87 },
      { 0: 1011, 1: 'Talent', 3: 1004, 5: 501, 14: 1, 26: 10, 32: 7, 33: 87 },
      // A spec talent granted once a bought spec talent is learned: the class tree talent it lists
      // too isn't waited for.
      { 0: 1012, 1: 'Talent', 2: 1001, 3: 1013, 5: 508, 26: 10, 32: 7, 33: 90 },
      // Two spec points a rank, after 5 spent in the spec's tree.
      { 0: 1013, 1: 'Talent', 5: 509, 15: 2, 26: 10, 32: 7, 33: 90, 39: 5 },
    ])
    const effects: Record<number, { effect: number; aura: number; misc: number; value: number; triggerSpell: number }[]> = {
      501: [{ effect: 6, aura: 52, misc: 0, value: 1, triggerSpell: 0 }],
      502: [{ effect: 6, aura: 52, misc: 0, value: 2, triggerSpell: 0 }],
      503: [{ effect: 6, aura: 137, misc: 2, value: 10, triggerSpell: 0 }],
      504: [{ effect: 6, aura: 4, misc: 0, value: 1, triggerSpell: 0 }],
      505: [{ effect: 6, aura: 333, misc: 0, value: 1, triggerSpell: 0 }],
      506: [{ effect: 155, aura: 0, misc: 0, value: 0, triggerSpell: 0 }],
      507: [],
      508: [],
      509: [],
    }
    const names: Record<number, string> = {
      501: 'Savagery',
      502: 'Savagery',
      503: 'Thick Hide',
      504: 'Dummy',
      505: 'Presence',
      506: 'Grip',
      507: 'Signature',
      508: 'Rage',
      509: 'Fury',
    }
    const client = {
      hasSpell: (id: number) => id in effects,
      spellName: (id: number) => names[id],
      spellText: (id: number) => `text ${id}`,
      spellIcon: (id: number) => (id === 501 ? 'Ability_Savagery' : undefined),
      spellEffects: (id: number) => effects[id] ?? [],
      spellRequirements: () => noReq,
    } as unknown as ClientData
    const talents = readTalents(dir, client, 60).get(12)!
    const byId = (id: number) => talents.find((t) => t.id === id)
    // Each tree top to bottom: by row and column, then the points spent in it to unlock, then level.
    expect(talents.map((t) => t.id)).toEqual([1003, 1001, 1010, 1009, 1012, 1002, 1006, 1005, 1007, 1008, 1013])
    expect(byId(1001)).toEqual({
      id: 1001,
      name: 'Savagery',
      icon: 'Ability_Savagery',
      cost: 1,
      row: 0,
      column: 0,
      ranks: [
        { spell: 501, text: 'text 501', effects: [{ target: 'critMelee', value: 1 }] },
        { spell: 502, text: 'text 502', effects: [{ target: 'critMelee', value: 2 }] },
      ],
    })
    expect(byId(1009)).toMatchObject({ cost: 1, unlock: 10, requires: [1001], wield: { titanGrip: true }, ranks: [{ spell: 506, effects: [] }] })
    expect(byId(1010)).toMatchObject({ cost: 1, signature: [40] })
    expect(byId(1013)).toMatchObject({ spec: 40, cost: 2, unlock: 5 })
    expect(byId(1012)).toMatchObject({ spec: 40, automatic: true, requires: [1013] })
    const identity = byId(1002)!
    expect(identity).toMatchObject({ spec: 40, automatic: true })
    expect(identity.choiceGroup).toBeUndefined()
    expect(identity.requires).toBeUndefined()
    expect(identity.cost).toBeUndefined()
    expect(byId(1005)).toMatchObject({ choiceGroup: 3, level: 20 })
    expect(byId(1005)?.automatic).toBeUndefined()
    expect(byId(1005)?.requires).toBeUndefined()
    expect(byId(1004)).toBeUndefined()
    expect(byId(1011)).toBeUndefined()
  })

  it('lists each tree by row, then column, where the client places its talents', () => {
    const dir = mkdtempSync(join(tmpdir(), 'layout-'))
    const write = (name: string, fields: number, rows: Record<number, number | string>[]) =>
      writeFileSync(join(dir, `${name}.dbc`), makeDbc(fields, rows))
    write('ChrClasses', 60, [{ 0: 12, 55: 'BARBARIAN' }])
    write('ChrSpecs', 65, [])
    write('CharacterAdvancementClassTypes', 5, [{ 0: 7, 2: 12, 4: 1 }])
    write('CharacterAdvancementTabTypes', 2, [{ 0: 87, 1: 'Class' }])
    const entry = (id: number, spell: number, row: number, column: number, connects: number[] = []) => ({
      0: id, 1: 'Talent', 5: spell, 14: 1, 26: 10, 32: 7, 33: 87, ...treePositionFields(row, column),
      ...uintsAtByte(103 * 4 + 3, connects),
    })
    // The low talent's lines come from both top ones, and from one that isn't in the data.
    write('CharacterAdvancement', 179, [entry(1, 501, 3, 1, [2, 3, 99]), entry(2, 502, 1, 4), entry(3, 503, 1, 2)])
    const adv = DbcFile.read(join(dir, 'CharacterAdvancement.dbc'))
    expect(treePosition(adv, 0)).toEqual([3, 1])
    const client = {
      hasSpell: () => true,
      spellName: (id: number) => ({ 501: 'Low', 502: 'Top right', 503: 'Top left' })[id],
      spellText: () => '',
      spellIcon: () => undefined,
      spellEffects: () => [{ effect: 6, aura: 52, misc: 0, value: 1, triggerSpell: 0 }],
      spellRequirements: () => noReq,
    } as unknown as ClientData
    const talents = readTalents(dir, client, 60).get(12)!
    expect(talents.map((t) => t.name)).toEqual(['Top left', 'Top right', 'Low'])
    expect(talents.map((t) => t.connects)).toEqual([undefined, undefined, [2, 3]])
  })

  it('is empty without the catalog', () => {
    expect(readTalents(mkdtempSync(join(tmpdir(), 'none-')), {} as ClientData, 60).size).toBe(0)
  })
})

describe('readTalentPoints', () => {
  it('reads the points at the highest level row up to the level, skipping flagged rows', () => {
    const dir = mkdtempSync(join(tmpdir(), 'essence-'))
    writeFileSync(
      join(dir, 'CharacterAdvancementEssence.dbc'),
      makeDbc(9, [
        { 0: 1, 1: 10, 2: 12, 7: 1, 8: 0 },
        { 0: 2, 1: 60, 2: 12, 7: 26, 8: 25 },
        { 0: 3, 1: 80, 2: 12, 7: 36, 8: 35 },
        // A row for some other match (a flag set): not the planner's.
        { 0: 4, 1: 60, 2: 12, 4: 1, 7: 99, 8: 99 },
        // Not a CoAC class.
        { 0: 5, 1: 60, 2: 1, 7: 50, 8: 50 },
      ]),
    )
    const points = readTalentPoints(dir, 60)
    expect(points.get(12)).toEqual({ class: 26, spec: 25 })
    expect(points.has(1)).toBe(false)
    expect(readTalentPoints(dir, 10).get(12)).toEqual({ class: 1, spec: 0 })
    expect(readTalentPoints(mkdtempSync(join(tmpdir(), 'none-')), 60).size).toBe(0)
  })
})

describe("what the server really gives the character", () => {
  type Effect = { index?: number; effect: number; aura: number; misc: number; miscB: number; value: number; triggerSpell: number; target: number }
  const make = (effects: Record<number, Effect[]>) =>
    ({
      spellEffects: (id: number) => (effects[id] ?? []).map((e, index) => ({ index, ...e })),
      spellRequirements: () => ({ ...noReq, passive: true }),
    }) as unknown as ClientData
  const fx = (effect: number, aura: number, misc: number, value: number, miscB = 0): Effect => ({ effect, aura, misc, miscB, value, triggerSpell: 0, target: 1 })

  it('leaves out a dummy aura, and an aura only for summons', () => {
    const client = make({ 1: [fx(3, 99, 0, 50), fx(190, 52, 0, 10), fx(6, 29, 0, 5)] })
    expect(rankEffects(client, 1)).toEqual([{ target: 'strength', value: 5 }])
  })

  it("reads a spell as the server's contracts rewrite it: Aggramar's Rage is Holy spell crit", () => {
    const client = make({ 560650: [fx(6, 52, 0, 3)], 707535: [fx(6, 237, 4, 50)] })
    expect(rankEffects(client, 560650)).toEqual([{ target: 'critSpell', value: 3, schools: 2, notCounted: 'school' }])
    // Malice: Fire spell power from Agility, not attack power.
    expect(rankEffects(client, 707535)).toEqual([{ target: 'spellPower', value: 50, from: 'agility', schools: 4, notCounted: 'school' }])
  })

  it("removes, adds and rewrites effects as the server's contracts do", () => {
    const client = make({
      300872: [fx(65, 192, 0, 10), fx(65, 192, 0, 10)],
      300382: [fx(6, 137, 0, 5)],
      300515: [fx(65, 118, 127, 6), fx(6, 133, 0, 10)],
      681529: [fx(6, 42, 0, 0), fx(6, 101, 1, 50), fx(190, 137, 2, 10)],
      300945: [fx(6, 22, 1, 1200)],
    })
    // Monster Hunting's second haste is gone; Xorothian Strength gains Intellect.
    expect(rankEffects(client, 300872)).toEqual([{ target: 'hasteMelee', value: 10 }])
    expect(rankEffects(client, 300382)).toEqual([
      { target: 'strength', value: 5, percent: true },
      { target: 'intellect', value: 5, percent: true },
    ])
    expect(rankEffects(client, 300515)).toEqual([{ target: 'health', value: 6, percent: true }])
    // Bone Ward's Stamina is an aura on the server; Cobalt-Plated Armor is the minions'.
    expect(rankEffects(client, 681529).map((e) => e.target)).toEqual(['armor', 'stamina'])
    expect(rankEffects(client, 300945)).toEqual([])
  })

  it("reads the Reaper's Domination talents as the server changes them", () => {
    const client = make({
      807886: [fx(6, 137, 0, 10), fx(6, 280, 0, 10)],
      680337: [fx(6, 101, 1, 30), fx(3, 0, 0, 0), fx(6, 47, 127, 30)],
      706784: [fx(6, 4, 0, 0)],
      560919: [{ ...fx(6, 42, 0, 0), triggerSpell: 800436 }],
      800436: [fx(6, 137, 0, 15), fx(6, 34, 0, 0)],
    })
    Object.assign(client, { spellStacks: () => 1 })
    // Spectre Strength's armor penetration is a percent of the rating, not of the target's armor.
    expect(rankEffects(client, 807886)).toEqual([
      { target: 'strength', value: 10, percent: true },
      { target: 'armorPenetrationRating', value: 10, percent: true },
    ])
    // Bolstered Form's armor is less damage taken, which isn't a stat.
    expect(rankEffects(client, 680337).map((e) => [e.target, e.value])).toEqual([['parry', 25]])
    expect(rankEffects(client, 706784)).toEqual([{ target: 'stamina', value: 100, from: 'armorPenetrationRating' }])
    expect(rankEffects(client, 560919)).toContainEqual(expect.objectContaining({ target: 'health', value: 3, percent: true }))
  })

  it('counts Magic Shell as the server works it out: attributes in Beetle Form, hit rating from all five', () => {
    const client = make({ 705970: [fx(6, 107, 12, 15), fx(6, 220, 224, 3), fx(6, 220, 224, 3, 1)] })
    const effects = rankEffects(client, 705970)
    expect(effects[0]).toEqual({ target: 'allStats', value: 15, percent: true, notCounted: 'form', aura: 803183 })
    expect(effects.slice(1).map((e) => [e.target, e.value, e.from])).toEqual(
      ['strength', 'agility', 'stamina', 'intellect', 'spirit'].map((from) => ['hitRating', 3, from]),
    )
  })

  it('counts a weapon training bonus other than crit, hit or expertise while the weapon is held', () => {
    const swords = { stances: 0, itemClass: 2, itemSubClassMask: 1 << 7 }
    expect(effectToStats(138, 0, 2, swords)).toEqual([{ target: 'hasteMelee', value: 2, held: 0x80 }])
    expect(effectToStats(280, 0, 16, { ...noReq, itemClass: 2, itemSubClassMask: 1 << 4 })).toEqual([
      { target: 'armorPenetration', value: 16, held: 0x10 },
    ])
  })

  it("adds what a server script works out: Dreadful's crit rating, Power of Yogg-Saron's attack power", () => {
    const client = make({ 680579: [fx(3, 0, 0, 100)], 806264: [fx(3, 0, 0, 250)] })
    expect(rankEffects(client, 680579)).toEqual([{ target: 'critRating', value: 100, from: 'dodgeParryRating' }])
    expect(rankEffects(client, 806264)).toEqual([{ target: 'attackPower', value: 250, from: 'critSpellRating' }])
  })

  it("follows the auras the server links to a spell: King of the Mountain's attack power from Stamina", () => {
    const client = make({ 570183: [fx(6, 4, 0, 0)], 570270: [fx(6, 268, 2, 30)] })
    const links = auraLinks([
      { spell_trigger: 570183, spell_effect: 570270, type: 2 },
      { spell_trigger: 570183, spell_effect: 1, type: 0 },
    ])
    expect(links.get(570183)).toEqual([570270])
    expect(rankEffects(client, 570183)).toEqual([])
    expect(rankEffects(client, 570183, links)).toEqual([{ target: 'attackPower', value: 30, from: 'stamina' }])
  })

  it("adds Hellfire Resolve's Strength from block rating, and counts attack speed as melee haste", () => {
    const client = make({ 573035: [fx(6, 23, 0, 0)] })
    expect(rankEffects(client, 573035)).toContainEqual({ target: 'strength', value: 50, from: 'blockRating' })
    expect(effectToStats(9, 0, 30, noReq)).toEqual([{ target: 'hasteMelee', value: 30 }])
  })

  it('turns attack power from armor and spell power from attack power into shares', () => {
    expect(effectToStats(285, 1, 50, noReq)).toEqual([{ target: 'attackPower', value: 2, from: 'armor' }])
    expect(effectToStats(237, 126, 20, noReq)).toEqual([{ target: 'spellPower', value: 20, from: 'attackPower' }])
    expect(effectToStats(237, 2, 50, noReq)).toEqual([{ target: 'spellPower', value: 50, from: 'attackPower', schools: 2, notCounted: 'school' }])
  })

  it('marks spell bonuses with the schools they are for, and counts the rest as usual', () => {
    expect(effectToStats(174, 32, 50, noReq, 0)).toEqual([{ target: 'spellPower', value: 50, from: 'strength', schools: 32, notCounted: 'school' }])
    // Ascension's crit by school: the physical part counts for every attack.
    expect(effectToStats(350, 1 | 4, 3, noReq)).toEqual([
      { target: 'critMelee', value: 3 },
      { target: 'critSpell', value: 3, schools: 4, notCounted: 'school' },
    ])
    // The server adds up spell hit whatever its MiscValue says (Cinderblade).
    expect(effectToStats(55, 1792, 6, noReq)).toEqual([{ target: 'hitSpell', value: 6 }])
  })
})
