import { describe, expect, it } from 'vitest'
import type { TalentInfo } from '../schema/schema.ts'
import type { ClientData } from './clientData.ts'
import { exclusiveGroups, readClassBuffs } from './classBuffs.ts'

interface FakeSpell {
  name: string
  effects?: { effect?: number; aura?: number; misc?: number; value?: number; target?: number; triggerSpell?: number; period?: number; mask?: number[] }[]
  passive?: boolean
  duration?: number
  stacks?: number
  family?: [number, number[]]
}

/** A client with just the spells a test names. */
function fakeClient(spells: Record<number, FakeSpell>): ClientData {
  return {
    spellEffects: (id: number) =>
      (spells[id]?.effects ?? []).map((e, index) => ({
        index,
        effect: 6,
        aura: 0,
        misc: 0,
        miscB: 0,
        value: 0,
        triggerSpell: 0,
        target: 1,
        period: 0,
        ...e,
      })),
    spellRequirements: (id: number) =>
      spells[id] ? { passive: !!spells[id]!.passive, stances: 0, allowUnshifted: false, itemClass: -1, itemSubClassMask: 0 } : undefined,
    spellDuration: (id: number) => spells[id]?.duration,
    spellStacks: (id: number) => spells[id]?.stacks ?? 1,
    spellFamily: (id: number) => (spells[id] ? { name: spells[id]!.family?.[0] ?? 0, flags: spells[id]!.family?.[1] ?? [0, 0, 0] } : undefined),
    spellClassMask: (id: number, i: number) => spells[id]?.effects?.[i]?.mask ?? [0, 0, 0],
    spellName: (id: number) => spells[id]?.name,
    spellIcon: () => undefined,
    spellText: () => '',
  } as unknown as ClientData
}

const HOUR = 3600000
/** Apply an aura: MOD_STAT (29) of a stat (1 agility) on the caster. */
const stat = (misc: number, value: number) => ({ aura: 29, misc, value })
const talent = (id: number, spells: number[]): TalentInfo =>
  ({ id, name: `Talent ${id}`, ranks: spells.map((spell) => ({ spell, text: '', effects: [] })) }) as TalentInfo

describe('class buffs', () => {
  const spells: Record<number, FakeSpell> = {
    // A shout, ranks 10 and 11, its family's flag 4, in a spell group.
    10: { name: 'Shout', effects: [stat(1, 10)], duration: HOUR, family: [4, [4, 0, 0]] },
    11: { name: 'Shout', effects: [stat(1, 20), { aura: 29, misc: 0, value: 5, target: 6 }], duration: HOUR, family: [4, [4, 0, 0]] },
    // Its Greater copy, giving the same.
    12: { name: 'Greater Shout', effects: [stat(1, 20)], duration: HOUR, family: [4, [4, 0, 0]] },
    // A stance, lasting until cancelled, on the raid around the caster.
    20: { name: 'Stance', effects: [{ effect: 65, aura: 22, misc: 16, value: 60 }], duration: -1 },
    // Too short, passive, on minions only, giving nothing the planner knows.
    30: { name: 'Burst', effects: [stat(0, 50)], duration: 20000 },
    31: { name: 'Passive', effects: [stat(0, 50)], duration: -1, passive: true },
    32: { name: 'Minions', effects: [{ effect: 190, aura: 29, value: 10 }], duration: HOUR },
    33: { name: 'Cleanse', effects: [{ aura: 4 }], duration: HOUR },
    // Talents: 20% and 40% more of the shout's effects, and a cooldown's 100% for a while.
    100: { name: 'Voice', passive: true, family: [4, [0, 0, 0]], effects: [{ aura: 108, misc: 8, value: 20, mask: [4, 0, 0] }] },
    101: { name: 'Voice', passive: true, family: [4, [0, 0, 0]], effects: [{ aura: 108, misc: 8, value: 40, mask: [4, 0, 0] }] },
    102: { name: 'Convergence', passive: true, effects: [{ effect: 36, triggerSpell: 103 }] },
    103: { name: 'Convergence', family: [4, [0, 0, 0]], effects: [{ aura: 108, misc: 8, value: 100, mask: [4, 0, 0] }] },
    // A flat 5 on the first effect alone, and another family's modifier.
    104: { name: 'Lungs', passive: true, family: [4, [0, 0, 0]], effects: [{ aura: 107, misc: 3, value: 5, mask: [4, 0, 0] }] },
    105: { name: 'Other', passive: true, family: [9, [0, 0, 0]], effects: [{ aura: 108, misc: 8, value: 50, mask: [4, 0, 0] }] },
  }
  const tables = {
    classSpells: [10, 12, 20, 30, 31, 32, 33].map((spellId) => ({ classId: 1, requiredLevel: 10, spellId })),
    progression: [
      { classId: 1, firstSpellId: 10, spellId: 11, requiredLevel: 50 },
      { classId: 1, firstSpellId: 10, spellId: 13, requiredLevel: 70 },
    ],
  }
  const groups = { members: [{ id: 7, spell_id: 10 }, { id: 7, spell_id: 12 }, { id: 8, spell_id: 20 }], rules: [{ group_id: 7, stack_rule: 1 }] }
  const talents = new Map([[1, [talent(1, [100, 101]), talent(2, [102]), talent(3, [104]), talent(4, [105])]]])

  it('reads the long self buffs and stances at their rank, with their groups and boosting talents', () => {
    const buffs = readClassBuffs(fakeClient(spells), tables, groups, talents, 60).get(1)
    expect(buffs).toEqual([
      // Stances first; group 8 has no rule, so it stacks.
      { id: 20, spell: 20, name: 'Stance', stance: true, effects: [{ target: 'frostResistance', value: 60 }] },
      {
        id: 10,
        spell: 11,
        name: 'Shout',
        groups: [7],
        // What it puts on the enemy isn't the caster's.
        effects: [{ target: 'agility', value: 20 }],
        boosts: [
          { talent: 1, ranks: [20, 40], percent: true },
          { talent: 3, ranks: [5], effects: [0] },
        ],
        // Its other ranks and its Greater copy say it's up too.
        auras: [12, 13],
      },
    ])
  })

  it('keeps a Greater copy giving more than its buff', () => {
    const more = { ...spells, 12: { ...spells[12]!, effects: [stat(1, 30)] } }
    const names = readClassBuffs(fakeClient(more), tables, groups, talents, 60).get(1)!.map((b) => b.name)
    expect(names).toEqual(['Stance', 'Greater Shout', 'Shout'])
  })

  it('keeps a buff giving nothing counted as a choice in a group with one that does', () => {
    const more = {
      ...spells,
      // Faster running, one at a time with the shout; a Greater one; and one whose group gives nothing.
      40: { name: 'Gust', effects: [{ aura: 31, value: 10 }], duration: -1 },
      41: { name: 'Greater Shout', effects: [{ aura: 31, value: 10 }], duration: HOUR },
      42: { name: 'Breeze', effects: [{ aura: 31, value: 10 }], duration: -1 },
    }
    const rows = [...tables.classSpells, ...[40, 41, 42].map((spellId) => ({ classId: 1, requiredLevel: 10, spellId }))]
    const members = [...groups.members, { id: 7, spell_id: 40 }, { id: 7, spell_id: 41 }, { id: 9, spell_id: 42 }]
    const buffs = readClassBuffs(fakeClient(more), { ...tables, classSpells: rows }, { ...groups, members, rules: [...groups.rules, { group_id: 9, stack_rule: 1 }] }, talents, 60).get(1)!
    expect(buffs.map((b) => b.name)).toEqual(['Gust', 'Stance', 'Shout'])
    expect(buffs[0]).toEqual({ id: 40, spell: 40, name: 'Gust', stance: true, groups: [7], effects: [] })
    // The Greater copy giving nothing counted is the shout's.
    expect(buffs[2]!.auras).toEqual([12, 13, 41])
  })

  it('takes the rank up to the level', () => {
    const shout = readClassBuffs(fakeClient(spells), tables, groups, talents, 40).get(1)!.find((b) => b.id === 10)
    expect(shout).toMatchObject({ spell: 10, effects: [{ value: 10 }] })
  })

  it("keeps a script's groups, and a script's corrections", () => {
    const formations = {
      800317: { name: 'Tower Formation', effects: [{ aura: 4 }], duration: -1, family: [4, [4, 0, 0]] as [number, number[]] },
      803417: { name: 'Assault Formation', effects: [stat(1, 5)], duration: -1 },
    }
    const rows = [800317, 803417].map((spellId) => ({ classId: 2, requiredLevel: 1, spellId }))
    const buffs = readClassBuffs(fakeClient({ ...spells, ...formations }), { classSpells: rows }, {}, new Map([[2, [talent(1, [100])]]]), 60).get(2)
    expect(buffs).toEqual([
      { id: 803417, spell: 803417, name: 'Assault Formation', stance: true, groups: [-3], effects: [{ target: 'agility', value: 5 }] },
      {
        id: 800317,
        spell: 800317,
        name: 'Tower Formation',
        stance: true,
        groups: [-3],
        // No talent changes what the script gives.
        effects: [
          { target: 'block', value: 10 },
          { target: 'armor', value: 50, percent: true, notCounted: 'unmodelled' },
        ],
      },
    ])
  })

  it('keeps stances giving nothing counted as a choice among themselves', () => {
    // The Cultist's Presences: procs the planner doesn't count, one up at a time by a script.
    const presences = {
      803035: { name: "Presence of Y'Shaarj", effects: [{ aura: 42 }], duration: -1 },
      803037: { name: "Presence of N'Zoth", effects: [{ aura: 42 }], duration: -1 },
      803082: { name: 'Presence of Yogg-Saron', effects: [{ aura: 231 }], duration: -1 },
      803339: { name: "Presence of C'Thun", effects: [{ aura: 42 }], duration: -1 },
      // A long buff giving nothing counted in the same kind of group stays out.
      561386: { name: "Whispers of N'Zoth", effects: [{ aura: 42 }], duration: HOUR },
    }
    const rows = [803035, 803037, 803082, 803339, 561386].map((spellId) => ({ classId: 25, requiredLevel: 1, spellId }))
    const buffs = readClassBuffs(fakeClient({ ...spells, ...presences }), { classSpells: rows }, {}, new Map(), 60).get(25)!
    expect(buffs.map((b) => b.name).sort()).toEqual(["Presence of C'Thun", "Presence of N'Zoth", "Presence of Y'Shaarj", 'Presence of Yogg-Saron'])
    const group = buffs[0]!.groups![0]!
    expect(group).toBeLessThan(0)
    for (const b of buffs) expect(b).toMatchObject({ stance: true, groups: [group], effects: [] })
  })

  it('reads the stances and buffs talents teach, marked with their talent', () => {
    // The Starcaller's Aspects: two the class learns, one a talent is, one a passive talent teaches.
    const aspects: Record<number, FakeSpell> = {
      500: { name: 'Aspect of the Stars', effects: [{ aura: 42 }], duration: -1 },
      501: { name: 'Aspect of the Warden', effects: [{ aura: 42 }], duration: -1 },
      502: { name: 'Aspect of the Cosmos', effects: [{ aura: 42 }], duration: -1 },
      503: { name: 'Goddess', passive: true, effects: [{ effect: 36, triggerSpell: 504 }] },
      504: { name: 'Aspect of the Goddess', effects: [stat(1, 10)], duration: -1 },
      // A talent's cooldown, and a talent teaching a spell the class learns anyway.
      505: { name: 'Burst', effects: [stat(0, 50)], duration: 20000 },
      506: { name: 'Again', passive: true, effects: [{ effect: 36, triggerSpell: 500 }] },
    }
    const rows = [500, 501].map((spellId) => ({ classId: 26, requiredLevel: 1, spellId }))
    const aspectGroups = { members: [500, 501, 502, 504].map((spell_id) => ({ id: 9, spell_id })), rules: [{ group_id: 9, stack_rule: 1 }] }
    const starcaller = new Map([[26, [talent(7254, [502]), talent(7255, [503]), talent(7256, [505]), talent(7257, [506])]]])
    const buffs = readClassBuffs(fakeClient(aspects), { classSpells: rows }, aspectGroups, starcaller, 60).get(26)!
    expect(buffs.map((b) => [b.name, b.talent])).toEqual([
      ['Aspect of the Cosmos', 7254],
      ['Aspect of the Goddess', 7255],
      ['Aspect of the Stars', undefined],
      ['Aspect of the Warden', undefined],
    ])
    expect(buffs[1]).toMatchObject({ id: 504, spell: 504, stance: true, groups: [9] })
    expect(buffs[1]!.effects.length).toBeGreaterThan(0)
  })

  it('reads what a stance keeps casting on the caster, and the talents changing that', () => {
    const every = (triggerSpell: number) => ({ aura: 23, triggerSpell, period: 2000 })
    const banners: Record<number, FakeSpell> = {
      600: { name: 'Banner of Conquest', effects: [every(601)], duration: -1, family: [24, [16, 0, 0]] },
      // On the raid around the caster and on its minions: only the first is the caster's.
      601: { name: 'Conquest', effects: [{ effect: 65, aura: 290, value: 5 }, { effect: 190, aura: 29, value: 9 }], duration: 20000, family: [24, [32, 0, 0]] },
      // What it casts runs out before the next, does its work at once, or stacks up.
      610: { name: 'Pulse', effects: [every(611)], duration: -1 },
      611: { name: 'Pulse', effects: [stat(1, 10)], duration: 1000 },
      620: { name: 'Mending', effects: [every(621)], duration: -1 },
      621: { name: 'Mending', effects: [{ effect: 10, value: 50 }] },
      630: { name: 'Frenzy', effects: [every(631)], duration: -1 },
      631: { name: 'Frenzy', effects: [stat(1, 10)], duration: 20000, stacks: 5 },
      // Talents changing the banner itself, and what it casts.
      640: { name: 'Pole', passive: true, family: [24, [0, 0, 0]], effects: [{ aura: 108, misc: 8, value: 50, mask: [16, 0, 0] }] },
      641: { name: 'Bannerman', passive: true, family: [24, [0, 0, 0]], effects: [{ aura: 108, misc: 8, value: 20, mask: [32, 0, 0] }] },
    }
    const learned = new Map([[18, [talent(1, [600]), talent(2, [610]), talent(3, [620]), talent(4, [630]), talent(5, [640]), talent(6, [641])]]])
    const buffs = readClassBuffs(fakeClient(banners), {}, {}, learned, 60).get(18)!
    expect(buffs.map((b) => b.name)).toEqual(['Banner of Conquest'])
    expect(buffs[0]).toMatchObject({ talent: 1, effects: [{ target: 'critMelee', value: 5 }, { target: 'critSpell', value: 5 }] })
    expect(buffs[0]!.boosts).toEqual([{ talent: 6, ranks: [20], percent: true }])
  })

  it("keeps the talents boosting a stance that gives nothing counted", () => {
    const presences: Record<number, FakeSpell> = {
      803035: { name: "Presence of Y'Shaarj", effects: [{ aura: 42 }], duration: -1, family: [4, [4, 0, 0]] },
      803037: { name: "Presence of N'Zoth", effects: [{ aura: 42 }], duration: -1 },
    }
    const rows = [803035, 803037].map((spellId) => ({ classId: 25, requiredLevel: 1, spellId }))
    const buffs = readClassBuffs(fakeClient({ ...spells, ...presences }), { classSpells: rows }, {}, new Map([[25, [talent(1, [100])]]]), 60).get(25)!
    expect(buffs.map((b) => b.boosts)).toEqual([undefined, [{ talent: 1, ranks: [20], percent: true }]])
  })

  it('keeps the Aeons and the Pestilences as choices, the talents\' among the class\'s', () => {
    const one = (name: string): FakeSpell => ({ name, effects: [{ aura: 42 }], duration: -1 })
    const sets = { 806290: one('Aeon of Renewal'), 806293: one('Aeon of Oblivion'), 802345: one('Pestilence of War'), 804786: one('Pestilence of Apocalypse') }
    const learned = new Map([[23, [talent(1, [804786])]], [28, [talent(2, [806290]), talent(3, [806293])]]])
    const buffs = readClassBuffs(fakeClient(sets), { classSpells: [{ classId: 23, requiredLevel: 4, spellId: 802345 }] }, {}, learned, 60)
    expect(buffs.get(23)!.map((b) => [b.name, b.talent, b.groups])).toEqual([['Pestilence of Apocalypse', 1, [-9]], ['Pestilence of War', undefined, [-9]]])
    expect(buffs.get(28)!.map((b) => [b.name, b.talent, b.groups])).toEqual([['Aeon of Oblivion', 3, [-8]], ['Aeon of Renewal', 2, [-8]]])
  })

  it("follows nested spell groups, and leaves out groups whose rule lets them stack", () => {
    const members = [
      { id: 1, spell_id: -2 },
      { id: 2, spell_id: 5 },
      { id: 3, spell_id: 6 },
    ]
    const rules = [
      { group_id: 1, stack_rule: 1 },
      { group_id: 3, stack_rule: 0 },
    ]
    expect([...exclusiveGroups(members, rules)]).toEqual([[5, [1]]])
  })
})
