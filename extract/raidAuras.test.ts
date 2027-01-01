import { describe, expect, it } from 'vitest'
import type { TalentInfo } from '../schema/schema.ts'
import type { ClientData } from './clientData.ts'
import {
  auraCategory,
  effectTarget,
  foldScripts,
  harmful,
  passedValue,
  patchEffects,
  patchValues,
  readRaidAuras,
  scriptPrefixes,
  SpellGroups,
  sameEffectGroup,
  spellSpecific,
} from './raidAuras.ts'
import { isLargestOnly, LARGEST_ONLY } from './largestOnly.ts'

interface FakeSpell {
  name: string
  effects?: { effect?: number; aura?: number; misc?: number; value?: number; target?: number; triggerSpell?: number }[]
  targetB?: [number, number, number]
  passive?: boolean
  duration?: number
  family?: number
  flags?: [number, number, number]
  dispel?: number
  attributesEx?: number
  attributesEx3?: number
  range?: number
  radius?: [number, number, number]
  cooldown?: number
}

/** A client with just the spells a test names. */
function fakeClient(spells: Record<number, FakeSpell>): ClientData {
  return {
    hasSpell: (id: number) => id in spells,
    spellEffects: (id: number) =>
      (spells[id]?.effects ?? []).map((e, index) => ({ index, effect: 6, aura: 0, misc: 0, miscB: 0, value: 0, triggerSpell: 0, target: 1, ...e })),
    exportSpell: (id: number) => {
      const s = spells[id]
      if (!s) return undefined
      return {
        id,
        name: s.name,
        ...(s.family && { spellFamilyName: s.family }),
        ...(s.flags && { spellFamilyFlags: s.flags }),
        ...(s.dispel && { dispel: s.dispel }),
        ...(s.attributesEx && { attributesEx: s.attributesEx }),
        ...(s.attributesEx3 && { attributesEx3: s.attributesEx3 }),
        ...(s.targetB && { effectImplicitTargetB: s.targetB }),
        ...(s.radius && { radius: s.radius }),
        ...(s.range && { range: { minHostile: 0, maxHostile: s.range, minFriend: 0, maxFriend: s.range } }),
      }
    },
    spellRequirements: (id: number) => (spells[id] ? { passive: !!spells[id]!.passive } : undefined),
    spellDuration: (id: number) => spells[id]?.duration,
    spellProcInfo: (id: number) => (spells[id] ? { recoveryTime: spells[id]!.cooldown ?? 0, categoryRecoveryTime: 0 } : undefined),
    spellStacks: () => 0,
    spellName: (id: number) => spells[id]?.name,
    spellIcon: () => undefined,
    spellText: () => '',
  } as unknown as ClientData
}

const talent = (id: number, spells: number[], spec?: number, extra: Partial<TalentInfo> = {}): TalentInfo =>
  ({ id, name: `Talent ${id}`, ...(spec && { spec }), ranks: spells.map((spell) => ({ spell, text: '', effects: [] })), ...extra }) as TalentInfo

describe('spell groups', () => {
  // Group 1 holds 10 and group 2; group 2 holds 20 and 21. Group 3 holds 10 and 20 too.
  const groups = new SpellGroups(
    [
      { id: 1, spell_id: 10 },
      { id: 1, spell_id: -2 },
      { id: 2, spell_id: 20 },
      { id: 2, spell_id: 21 },
      { id: 3, spell_id: 10 },
      { id: 3, spell_id: 20 },
    ],
    [
      { group_id: 1, stack_rule: 0 },
      { group_id: 2, stack_rule: 2 },
      { group_id: 3, stack_rule: 1 },
    ],
  )

  it('flattens nested groups', () => {
    expect(groups.ofSpell.get(20)).toEqual([1, 2, 3])
    expect([...groups.spellsOf.get(1)!]).toEqual([10, 20, 21])
  })

  it('takes the first rule set, skipping a group whose subgroup holds both', () => {
    // 20 and 21: group 1 is skipped (both in its subgroup 2), so group 2's rule.
    expect(groups.rule(20, 21)).toEqual({ group: 2, rule: 2 })
    // 10 and 20: group 1's rule is 0, so group 3's.
    expect(groups.rule(10, 20)).toEqual({ group: 3, rule: 1 })
    expect(groups.rule(10, 21)).toBeUndefined()
  })

  it('works out a same-effect group by its commonest aura type, haste counted as one', () => {
    const same = new SpellGroups(
      [
        { id: 5, spell_id: 50 },
        { id: 5, spell_id: 51 },
        { id: 5, spell_id: 52 },
      ],
      [{ group_id: 5, stack_rule: 3 }],
    )
    const auras: Record<number, number[]> = { 50: [192], 51: [140, 29], 52: [138, 29] }
    expect(same.sameEffectAuras(5, (s) => auras[s] ?? [])).toEqual([138, 192, 140])
    expect(same.sameEffectAuras(2000182, () => [])).toEqual([192, 216])
  })

  it('counts only area auras in the raid groups', () => {
    const raid = new SpellGroups(
      [
        { id: 2000181, spell_id: 60 },
        { id: 7, spell_id: 60 },
      ],
      [
        { group_id: 2000181, stack_rule: 3 },
        { group_id: 7, stack_rule: 3 },
      ],
    )
    const types = new Map([
      [2000181, [290, 52, 57]],
      [7, [52]],
    ])
    expect(sameEffectGroup(raid, types, 60, { effect: 65, aura: 52 })).toBe(2000181)
    expect(sameEffectGroup(raid, types, 60, { effect: 6, aura: 52 })).toBe(7)
    expect(sameEffectGroup(raid, types, 60, { effect: 6, aura: 29 })).toBeUndefined()
  })
})

describe('effects', () => {
  it('finds who an aura lands on', () => {
    expect(effectTarget({ effect: 6, aura: 29, value: 5, target: 1 }, 0)).toBe('self')
    expect(effectTarget({ effect: 65, aura: 29, value: 5, target: 1 }, 0)).toBe('raid')
    expect(effectTarget({ effect: 35, aura: 29, value: 5, target: 1 }, 0)).toBe('party')
    expect(effectTarget({ effect: 6, aura: 29, value: 5, target: 21 }, 0)).toBe('ally')
    expect(effectTarget({ effect: 6, aura: 22, value: -500, target: 6 }, 0)).toBe('enemy')
    // A point, then the enemies around it.
    expect(effectTarget({ effect: 6, aura: 87, value: 10, target: 18 }, 15)).toBe('enemyArea')
    // Any unit: by what it does, or by spell_custom_attr.
    expect(effectTarget({ effect: 6, aura: 87, value: 10, target: 25 }, 0)).toBe('enemy')
    expect(effectTarget({ effect: 6, aura: 87, value: 10, target: 25 }, 0, false)).toBe('ally')
    expect(effectTarget({ effect: 27, aura: 3, value: 10, target: 18 }, 0)).toBe('enemyArea')
  })

  it('tells harmful auras by their value', () => {
    expect(harmful(87, 10)).toBe(true)
    expect(harmful(87, -10)).toBe(false)
    expect(harmful(29, -10)).toBe(true)
    expect(harmful(3, 0)).toBe(true)
  })

  it('sorts effects into categories', () => {
    expect(auraCategory(22, 1, -500, true)).toBe('armorReduction')
    expect(auraCategory(101, 1, 25, false)).toBe('armor')
    expect(auraCategory(22, 126, 50, false)).toBe('resistance')
    expect(auraCategory(87, 127, 4, true)).toBe('damageTaken')
    // No damage school: it changes nothing.
    expect(auraCategory(87, 0, -5, false)).toBe('other')
    expect(auraCategory(87, 127, -10, false)).toBe('damageReduction')
    expect(auraCategory(186, 0, 3, true)).toBe('hitTaken')
    expect(auraCategory(57, 0, 5, false)).toBe('crit')
    expect(auraCategory(192, 0, -20, true)).toBe('attackSpeedSlow')
    expect(auraCategory(216, 0, -30, true)).toBe('castSpeedSlow')
    expect(auraCategory(192, 0, 10, false)).toBe('haste')
    expect(auraCategory(99, 0, -100, true)).toBe('attackPowerReduction')
  })
})

describe('spell specific slots', () => {
  const row = (family: number, flags: [number, number, number], extra: object = {}) => ({
    id: 1,
    family,
    flags,
    dispel: 0,
    attributesEx: 0,
    attributesEx3: 0,
    auraInterruptFlags: 0,
    targetB: [0, 0, 0] as [number, number, number],
    radius: [0, 0, 0] as [number, number, number],
    ...extra,
  })
  it('reads the server types', () => {
    expect(spellSpecific(row(10, [0, 0, 0x20]), [], 1)).toBe('aura')
    expect(spellSpecific(row(9, [0, 0, 0], { dispel: 4 }), [], 1)).toBe('sting')
    expect(spellSpecific(row(5, [0, 0, 0], { dispel: 2 }), [], 1)).toBe('curse')
    expect(spellSpecific(row(15, [0, 0, 0], { id: 48263 }), [], 1)).toBe('presence')
    expect(spellSpecific(row(0, [0, 0, 0]), [], 1)).toBeUndefined()
  })
})

describe('raid auras', () => {
  const spells: Record<number, FakeSpell> = {
    // A raid shout, in the raid AP group.
    100: { name: 'Shout', effects: [{ effect: 65, aura: 166, value: 10 }], duration: 120000 },
    // A debuff from a talent, on the enemy, at 30 yards.
    200: { name: 'Sunder', effects: [{ aura: 22, misc: 1, value: -500, target: 6 }], duration: 30000, range: 30 },
    // Its other rank.
    201: { name: 'Sunder', effects: [{ aura: 22, misc: 1, value: -700, target: 6 }], duration: 30000, range: 30 },
    // A rival armor debuff, exclusive with it.
    300: { name: 'Expose', effects: [{ aura: 22, misc: 1, value: -600, target: 6 }], duration: 30000, range: 5 },
    // A passive that procs a party buff, and a self-only passive.
    400: { name: 'Inspire', passive: true, effects: [{ aura: 42, triggerSpell: 401 }] },
    401: { name: 'Inspired', effects: [{ effect: 35, aura: 54, value: 3 }], duration: 10000 },
    500: { name: 'Toughness', passive: true, effects: [{ aura: 29, value: 5 }] },
    // Two auras of a paladin-style family, one per caster.
    600: { name: 'Aura A', family: 10, flags: [0, 0, 0x20], effects: [{ effect: 35, aura: 22, misc: 1, value: 100 }] },
    601: { name: 'Aura B', family: 10, flags: [0, 0, 0x20], effects: [{ effect: 35, aura: 22, misc: 126, value: 100 }] },
    // A spell a server script casts.
    700: { name: 'Scripted', passive: true, effects: [{ effect: 65, aura: 192, value: 10 }] },
    // A pet's spell a script only names (it scales the pet's damage).
    701: { name: 'Pet Spit', effects: [{ aura: 22, misc: 1, value: -100, target: 6 }], duration: 10000 },
    // A trainer's ranks, each upgrading the one before.
    800: { name: 'Ballad', effects: [{ aura: 99, value: -70, target: 6 }], duration: 30000 },
    801: { name: 'Ballad', effects: [{ aura: 99, value: -125, target: 6 }], duration: 30000 },
    802: { name: 'Ballad', effects: [{ aura: 99, value: -160, target: 6 }], duration: 30000 },
  }
  const client = fakeClient(spells)
  const tables = {
    classSpells: [
      { classId: 1, requiredLevel: 10, spellId: 100 },
      { classId: 2, requiredLevel: 20, spellId: 300 },
      { classId: 2, requiredLevel: 1, spellId: 400 },
      { classId: 2, requiredLevel: 1, spellId: 500 },
      { classId: 3, requiredLevel: 1, spellId: 600 },
      { classId: 3, requiredLevel: 1, spellId: 601 },
    ],
    trainerOffers: [
      { classId: 1, requiredLevel: 16, firstSpellId: 0, spellId: 800 },
      { classId: 1, requiredLevel: 22, firstSpellId: 800, spellId: 801 },
      { classId: 1, requiredLevel: 28, firstSpellId: 801, spellId: 802 },
      { classId: 1, requiredLevel: 70, firstSpellId: 802, spellId: 803 },
    ],
  }
  const server = {
    groupMembers: [
      { id: 2000180, spell_id: 100 },
      { id: 8, spell_id: 200 },
      { id: 8, spell_id: 300 },
      { id: 2000182, spell_id: 700 },
      { id: 9, spell_id: 701 },
    ],
    groupRules: [
      { group_id: 2000180, stack_rule: 3 },
      { group_id: 8, stack_rule: 1 },
      { group_id: 2000182, stack_rule: 3 },
      { group_id: 9, stack_rule: 1 },
    ],
    ranks: [
      { first_spell_id: 200, spell_id: 200, rank: 1 },
      { first_spell_id: 200, spell_id: 201, rank: 2 },
    ],
  }
  const talents = new Map([[1, [talent(9, [200, 201], 11)]]])
  const classes = [
    { id: 1, name: 'Warrior', specs: [{ id: 11, name: 'Arms' }] },
    { id: 2, name: 'Rogue' },
    { id: 3, name: 'Knight of Light' },
  ]
  const file = readRaidAuras(client, tables, server, talents, classes, 60, { dataVersion: 'v' }, [
    { spellId: 700, files: ['AscensionLight.cpp'] },
    { spellId: 701, files: ['AscensionLight.cpp'], pet: ['AscensionLight.cpp'] },
  ])
  const aura = (id: number) => file.auras.find((a) => a.id === id)

  it('reads buffs and debuffs with their targets, providers and groups', () => {
    expect(file.auras.map((a) => a.id)).toEqual([100, 200, 300, 401, 600, 601, 700, 800])
    expect(aura(100)).toMatchObject({
      kind: 'buff',
      target: 'raid',
      groups: [2000180],
      providers: [{ classId: 1, className: 'Warrior', via: 'class', level: 10 }],
      effects: [{ category: 'attackPower', sameEffectGroup: 2000180, area: true }],
    })
    // The talent's top rank, for its spec.
    expect(aura(200)).toMatchObject({
      spell: 201,
      kind: 'debuff',
      target: 'enemy',
      range: 30,
      providers: [{ classId: 1, talent: 9, talentName: 'Talent 9', specs: [11], specNames: ['Arms'], via: 'talent' }],
      effects: [{ category: 'armorReduction', value: -700, hostile: true }],
    })
    // Cast by a passive's proc; the self-only passive left out.
    expect(aura(401)?.providers).toEqual([{ classId: 2, className: 'Rogue', via: 'proc', from: 400 }])
    expect(aura(401)?.effects[0]?.category).toBe('hit')
    expect(aura(500)).toBeUndefined()
    expect(aura(700)?.providers).toEqual([{ classId: 3, className: 'Knight of Light', via: 'script', scripts: ['AscensionLight.cpp'] }])
    // A pet's spell isn't the class's.
    expect(aura(701)).toBeUndefined()
  })

  it('lists the largest-only aura types', () => {
    expect(file.largestOnly).toBe(LARGEST_ONLY)
    // The fixture's auras are attack power, armor and hit: they add up.
    expect(file.auras.flatMap((a) => a.effects).some((e) => e.largestOnly)).toBe(false)
  })

  it('reads a trainer chain as one aura at its top rank by the level', () => {
    expect(aura(800)).toMatchObject({ spell: 802, providers: [{ classId: 1, via: 'trainer', level: 28 }] })
    expect(aura(800)?.effects[0]?.value).toBe(-160)
  })

  it('finds the pairs that clash', () => {
    expect(file.clashes).toContainEqual({ auras: [200, 300], group: 8, rule: 'exclusive' })
    expect(file.clashes).toContainEqual({ auras: [600, 601], specific: 'aura', sameCasterOnly: true })
    expect(file.clashes.some((c) => c.auras.includes(100))).toBe(false)
  })

  it('says which auras several casters keep one each of', () => {
    expect(aura(200)?.stacksFromSeveralCasters).toBe(false)
    expect(aura(600)?.stacksFromSeveralCasters).toBe(false)
    expect(aura(600)?.specific).toEqual({ type: 'aura', scope: 'sameCaster' })
  })

  it('lists the groups with their rules', () => {
    expect(file.groups[8]).toMatchObject({ rule: 'exclusive', ruleId: 1, spells: [200, 300], spellNames: ['Sunder', 'Expose'] })
    expect(file.groups[2000180]).toMatchObject({ rule: 'exclusiveSameEffect', auraTypes: [166, 167], areaOnly: true })
    expect(file.groups[-1]?.rule).toBe('scripted')
  })

  it('maps class names to script files', () => {
    expect(scriptPrefixes('Witch Hunter')).toEqual(['AscensionWitchHunter'])
    expect(scriptPrefixes('Knight of Xoroth')).toEqual(['AscensionKnightofXoroth', 'AscensionXoroth'])
  })

  it('folds a class script into the other ways its class gets the aura', () => {
    const talent = { classId: 2, className: 'Barbarian', talent: 7, talentName: 'Frenzy', specs: [3], via: 'talent' as const }
    const script = { classId: 2, className: 'Barbarian', via: 'script' as const, scripts: ['AscensionBarbarian.cpp'] }
    const other = { classId: 4, className: 'Ranger', via: 'script' as const, scripts: ['AscensionRanger.cpp'] }
    expect(foldScripts([talent, script, other])).toEqual([{ ...talent, scripts: ['AscensionBarbarian.cpp'] }, other])
    const twin = { ...script, scripts: ['AscensionBarbarianTalents.cpp'], level: 20 }
    expect(foldScripts([script, twin])).toEqual([{ ...script, scripts: ['AscensionBarbarian.cpp', 'AscensionBarbarianTalents.cpp'], level: 20 }])
  })

  it('folds a class script into the talent whose debuff the same script casts', () => {
    const script = { classId: 2, className: 'Barbarian', via: 'script' as const, scripts: ['AscensionBarbarian.cpp'] }
    const cast = { ...script, talent: 7, talentName: 'Frenzy', specs: [3], via: 'triggered' as const, from: 99 }
    expect(foldScripts([script, cast])).toEqual([cast])
    expect(foldScripts([cast, script])).toEqual([cast])
    // Another file, or another class, is its own way to get it.
    const elsewhere = { ...script, scripts: ['AscensionBarbarianEvents.cpp'] }
    expect(foldScripts([elsewhere, cast])).toEqual([elsewhere, cast])
    const ranger = { ...script, classId: 4, className: 'Ranger' }
    expect(foldScripts([ranger, cast])).toEqual([ranger, cast])
  })

  it('folds a gated script only into its talent', () => {
    const talent = { classId: 2, className: 'Barbarian', talent: 7, talentName: 'Frenzy', via: 'talent' as const }
    const otherTalent = { ...talent, talent: 8, talentName: 'Rage' }
    const gated = { ...talent, via: 'script' as const, from: 99, scripts: ['AscensionBarbarian.cpp'] }
    expect(foldScripts([otherTalent, gated])).toEqual([otherTalent, gated])
    expect(foldScripts([talent, otherTalent, gated])).toEqual([{ ...talent, scripts: ['AscensionBarbarian.cpp'] }, otherTalent])
  })
})

describe('auras only a script casts', () => {
  const file = readRaidAuras(
    fakeClient({
      // Two Pestilences on the Knight, and what each puts on enemies.
      801053: { name: 'Conquest', effects: [{ aura: 4 }] },
      801071: { name: 'Conquest', effects: [{ effect: 129, aura: 65, value: -10 }, { aura: 4 }], radius: [12, 0, 0] },
      802344: { name: 'Famine', effects: [{ aura: 4 }] },
      802347: { name: 'Famine', effects: [{ effect: 129, aura: 192, value: -10 }] },
      // A spell only summoning the grove, whose blessing the server changes.
      800180: { name: 'Grove', effects: [{ effect: 28 }] },
      800186: { name: 'Blessing', effects: [{ effect: 65, aura: 87 }, { effect: 65, aura: 4 }, { effect: 65, aura: 136, value: 25 }] },
    }),
    { classSpells: [{ classId: 1, requiredLevel: 10, spellId: 801053 }, { classId: 1, requiredLevel: 10, spellId: 802344 }] },
    {},
    new Map([[2, [talent(5, [800180], 21)]]]),
    [
      { id: 1, name: 'Knight of Xoroth' },
      { id: 2, name: 'Primalist', specs: [{ id: 21, name: 'Grove' }] },
    ],
    60,
    { dataVersion: 'v' },
  )
  const aura = (id: number) => file.auras.find((a) => a.id === id)

  it('gives them the spell they come from, with the script', () => {
    expect(aura(801071)).toMatchObject({ kind: 'mixed', target: 'enemyArea', radius: 12 })
    expect(aura(801071)?.providers).toEqual([
      { classId: 1, className: 'Knight of Xoroth', via: 'triggered', from: 801053, scripts: ['AscensionXorothAuras.cpp'] },
    ])
    expect(aura(800186)?.providers).toMatchObject([{ classId: 2, talent: 5, specs: [21], via: 'triggered', from: 800180 }])
  })

  it('keeps one from each caster, beside the buff casting it', () => {
    expect(file.clashes).toContainEqual({ auras: [801071, 802347], group: -10, rule: 'scripted', sameCasterOnly: true })
    expect(file.clashes.some((c) => c.auras.includes(801053) && c.auras.includes(801071))).toBe(false)
  })

  it('has the effects as the server changes them', () => {
    expect(aura(800186)?.effects[2]).toMatchObject({ index: 2, aura: 118, value: 25, category: 'healing' })
    expect(patchEffects(803524, [{ index: 0, aura: 42 }, { index: 1, aura: 138 }])).toEqual([{ index: 0, aura: 42 }])
    expect(patchEffects(1, [{ index: 0, aura: 42 }])).toEqual([{ index: 0, aura: 42 }])
    // Bolstered Form's armor is less damage taken, of every school; Skulltaker leaves no debuff.
    expect(patchEffects(680337, [{ index: 0, aura: 101, misc: 1, value: 30 }])).toEqual([{ index: 0, aura: 87, misc: 127, value: -25 }])
    expect(patchEffects(803900, [{ index: 0, aura: 0 }, { index: 1, aura: 271 }])).toEqual([{ index: 0, aura: 0 }])
  })
})

describe('spells cast by other effects than a plain trigger', () => {
  const file = readRaidAuras(
    fakeClient({
      // Trigger with value: the debuff's own value is a placeholder.
      10: { name: 'Deluge', effects: [{ effect: 2 }, { effect: 142, value: -25, triggerSpell: 20 }] },
      11: { name: 'Deluge', effects: [{ effect: 2 }, { effect: 142, value: -140, triggerSpell: 20 }] },
      20: { name: 'Deluge', effects: [{ aura: 344, value: 1, target: 6 }] },
      // CoA's proc aura, and a delayed cast.
      30: { name: 'Dirty Blades', passive: true, effects: [{ aura: 354, value: 20, triggerSpell: 31 }] },
      31: { name: 'Dirty Blades', effects: [{ effect: 2, target: 6 }, { aura: 118, value: -20, target: 6 }] },
      40: { name: 'Wrath', effects: [{ effect: 183, triggerSpell: 41 }] },
      41: { name: 'Wrath', effects: [{ aura: 79, value: -10, target: 6 }] },
      // Assault, whose debuff the server takes off.
      803108: { name: 'Assault', effects: [{ effect: 2 }, { effect: 142, value: 5, triggerSpell: 803109 }] },
      803109: { name: 'Assaulted', effects: [{ aura: 187, value: 3, target: 6 }] },
    }),
    { progression: [{ classId: 1, firstSpellId: 10, spellId: 11, requiredLevel: 58 }] },
    {},
    new Map([[1, [talent(1, [10]), talent(2, [30]), talent(3, [40]), talent(4, [803108])]]]),
    [{ id: 1, name: 'Ranger' }],
    60,
    { dataVersion: 'v' },
  )
  const aura = (id: number) => file.auras.find((a) => a.id === id)

  it('follows them', () => {
    expect(aura(31)?.providers).toMatchObject([{ talent: 2, via: 'proc', from: 30 }])
    expect(aura(41)?.providers).toMatchObject([{ talent: 3, via: 'triggered', from: 40 }])
  })

  it('gives the spell the value passed, at the rank for the level', () => {
    expect(aura(20)?.effects[0]).toMatchObject({ value: -140, category: 'attackPowerReduction' })
  })

  it('keeps a value of the spell\'s own, and passes a proc\'s to the first effect only', () => {
    expect(passedValue({ index: 0, value: -30 }, { value: 10, first: true })).toBe(-30)
    expect(passedValue({ index: 0, value: 0 }, { value: -40, first: true })).toBe(-40)
    expect(passedValue({ index: 1, value: 0 }, { value: -40, first: true })).toBe(0)
    expect(passedValue({ index: 1, value: 1 }, { value: 95 })).toBe(95)
    expect(passedValue({ index: 0, value: 1 })).toBe(1)
  })

  it('leaves out a cast the server takes off', () => {
    expect(aura(803109)).toBeUndefined()
  })
})

describe('a talent\'s replacement spell the trainer has more ranks of', () => {
  it('comes from the talent only', () => {
    const file = readRaidAuras(
      fakeClient({
        60: { name: 'Warbringer', passive: true, effects: [{ aura: 4 }] },
        70: { name: 'Warbringer', effects: [{ aura: 118, value: -25, target: 6 }] },
        71: { name: 'Warbringer', effects: [{ aura: 118, value: -50, target: 6 }] },
      }),
      {
        talentReplacements: [
          {
            classId: 1,
            specId: 0,
            parentSpellId: 60,
            originalSpellId: 50,
            ranks: [
              { spellId: 70, requiredLevel: 0 },
              { spellId: 71, requiredLevel: 18 },
            ],
          },
        ],
        trainerOffers: [{ classId: 1, requiredLevel: 18, firstSpellId: 0, spellId: 71 }],
      },
      {},
      new Map([[1, [talent(5, [60])]]]),
      [{ id: 1, name: 'Knight' }],
      60,
      { dataVersion: 'v' },
    )
    expect(file.auras.map((a) => a.id)).toEqual([70])
    expect(file.auras[0]!.providers).toMatchObject([{ talent: 5, via: 'replacement' }])
    expect(file.auras[0]!.providers).toHaveLength(1)
  })
})

describe('support tracks', () => {
  const spells: Record<number, FakeSpell> = {
    // A hit aura, in the server's hit family group.
    10: { name: 'Hit Aura', passive: true, effects: [{ effect: 35, aura: 54, value: 1 }] },
    // A haste banner the server leaves out of the haste group: a force cast of a raid aura.
    20: { name: 'Banner', effects: [{ effect: 140, triggerSpell: 21 }], cooldown: 30000 },
    21: { name: 'Banner Aura', effects: [{ effect: 35, aura: 192, value: 5 }] },
    // A debuff, cast by a proc of a force-cast aura, -2% damage taken in Spell.dbc, +2% on the server.
    30: { name: 'Debuff Talent', passive: true, effects: [{ effect: 140, triggerSpell: 31 }] },
    31: { name: 'Debuff Proc', passive: true, effects: [{ aura: 42, triggerSpell: 32 }] },
    32: { name: 'Debuff Hit', effects: [{ effect: 2 }] },
    803513: { name: 'To The Bone', effects: [{ aura: 22, misc: 126, value: -20, target: 6 }, { aura: 87, misc: 126, value: -2, target: 6 }] },
    // A raid cooldown with no aura of its own, which leaves Exhaustion.
    40: { name: 'Cooldown', effects: [{ effect: 142, triggerSpell: 41 }], cooldown: 60000 },
    41: { name: 'Cooldown Aura', effects: [{ aura: 231, triggerSpell: 42, target: 21 }, { effect: 64, triggerSpell: 573255, target: 21 }] },
    42: { name: 'Cooldown Hit', effects: [{ effect: 2 }] },
    573255: { name: 'Exhaustion', effects: [{ aura: 4, target: 21 }] },
    // Two talents in one spot of the class tree.
    50: { name: 'Left', passive: true, effects: [{ aura: 29, value: 5 }] },
    51: { name: 'Right', passive: true, effects: [{ aura: 29, value: 5 }] },
  }
  const client = fakeClient(spells)
  const server = {
    groupMembers: [{ id: 2113012, spell_id: 10 }],
    groupRules: [{ group_id: 2113012, stack_rule: 1, description: 'CoA class auras: hit:all' }],
    linked: [{ spell_trigger: 32, spell_effect: 803513, type: 0 }],
  }
  const choice = (id: number, spell: number, group: number, level: number) => talent(id, [spell], 11, { choiceGroup: group, level })
  const talents = new Map([
    [
      1,
      [
        choice(1, 10, 500, 20),
        choice(2, 20, 500, 20),
        choice(3, 30, 600, 40),
        choice(4, 40, 600, 40),
        talent(5, [50], undefined, { row: 2, column: 1 }),
        talent(6, [51], undefined, { row: 2, column: 1 }),
      ],
    ],
  ])
  const classes = [{ id: 1, name: 'Guardian', specs: [{ id: 11, name: 'Inspiration' }] }]
  const file = readRaidAuras(client, {}, server, talents, classes, 60, { dataVersion: 'v' })
  const tiers = file.tracks[0]!.tiers
  const option = (talent: number) => tiers.flatMap((t) => t.options).find((o) => o.talent === talent)

  it('lists each support spec\'s tiers by level, with both options', () => {
    expect(file.tracks).toHaveLength(1)
    expect(file.tracks[0]).toMatchObject({ classId: 1, className: 'Guardian', spec: 11, specName: 'Inspiration' })
    expect(tiers.map((t) => [t.choiceGroup, t.level, t.options.map((o) => o.talent)])).toEqual([
      [500, 20, [1, 2]],
      [600, 40, [3, 4]],
    ])
  })

  it('gives every spell an option reaches, aura or not, with cooldowns and groups', () => {
    expect(option(2)?.spells).toEqual([
      { id: 20, name: 'Banner', cooldown: 30000 },
      { id: 21, name: 'Banner Aura', via: 'triggered', from: 20, aura: 21 },
    ])
    expect(option(1)?.spells).toEqual([{ id: 10, name: 'Hit Aura', passive: true, groups: [2113012], aura: 10 }])
    expect(option(3)?.spells.map((s) => [s.id, s.via])).toEqual([
      [30, undefined],
      [31, 'triggered'],
      [32, 'proc'],
      [803513, 'linked'],
    ])
    expect(option(4)?.spells.map((s) => s.id)).toEqual([40, 41, 42, 573255])
  })

  it('puts each option in its family', () => {
    expect(option(1)).toMatchObject({ family: 'hit', familyGroup: 2113012 })
    expect(option(2)).toMatchObject({ family: 'haste' })
    expect(option(2)?.familyGroup).toBeUndefined()
    expect(option(3)).toMatchObject({ family: 'damageTaken' })
    expect(option(4)).toMatchObject({ family: 'raidCooldown', lockout: 573255 })
  })

  it('reads the debuffs past the usual depth, with the server\'s value', () => {
    const debuff = file.auras.find((a) => a.id === 803513)
    expect(debuff?.effects.map((e) => [e.value, e.category])).toEqual([
      [-20, 'resistanceReduction'],
      [2, 'damageTaken'],
    ])
    expect(debuff?.providers).toEqual([
      { classId: 1, className: 'Guardian', talent: 3, talentName: 'Talent 3', specs: [11], specNames: ['Inspiration'], via: 'linked', from: 32 },
    ])
    expect(patchValues(1, [{ aura: 87, value: -2 }])).toEqual([{ aura: 87, value: -2 }])
  })

  it('lists the trees\' either-or spots, and the groups\' descriptions', () => {
    expect(file.talentChoices).toEqual([
      {
        classId: 1,
        className: 'Guardian',
        row: 2,
        column: 1,
        talents: [
          { id: 5, name: 'Talent 5', spells: [50] },
          { id: 6, name: 'Talent 6', spells: [51] },
        ],
      },
    ])
    expect(file.groups[2113012]?.description).toBe('CoA class auras: hit:all')
  })
})

describe('largest-only aura types', () => {
  it('marks the sides the server counts only the largest of', () => {
    expect(isLargestOnly(118, -50)).toBe(true)
    expect(isLargestOnly(118, 10)).toBe(true)
    expect(isLargestOnly(31, 40)).toBe(true)
    expect(isLargestOnly(31, -40)).toBe(false)
    expect(isLargestOnly(33, -50)).toBe(true)
    expect(isLargestOnly(143, 20)).toBe(true)
    expect(isLargestOnly(143, 0)).toBe(false)
    // Healing done: the caster's ones multiply.
    expect(isLargestOnly(136, -50)).toBe(false)
    expect(isLargestOnly(29, 10)).toBe(false)
  })

  it('names each type with how it is compared', () => {
    expect(LARGEST_ONLY.find((t) => t.aura === 234)).toMatchObject({ auraName: 'MECHANIC_DURATION_MOD_NOT_STACK', per: 'misc', sign: 'negative' })
    expect(LARGEST_ONLY.find((t) => t.aura === 194)).toMatchObject({ auraName: 'MOD_TARGET_ABSORB_SCHOOL', per: 'school', sign: 'positive' })
    expect(new Set(LARGEST_ONLY.map((t) => t.aura)).size).toBe(LARGEST_ONLY.length)
    expect(LARGEST_ONLY.every((t) => !t.auraName.startsWith('AURA_'))).toBe(true)
  })
})
