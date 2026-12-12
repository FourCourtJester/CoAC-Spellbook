import { describe, expect, it } from 'vitest'
import type { ExportedSpell } from '../../src/data/spellSchema.ts'
import { DbcFile } from './dbc.ts'
import { buildSpellExport } from './spellExport.ts'
import { float32, readSpellEntry, SPELL_FIELD_COUNT, spellEntryLinks } from './spellEntry.ts'

/** A Spell.dbc with one record: `set` fills columns (strings go in the string block). */
function spellDbc(set: Record<number, number | string>, floats: number[] = []): DbcFile {
  const fields = SPELL_FIELD_COUNT
  const strings: Buffer[] = [Buffer.from([0])]
  let size = 1
  const record = Buffer.alloc(fields * 4)
  for (const [at, v] of Object.entries(set)) {
    const col = Number(at)
    if (typeof v === 'string') {
      const b = Buffer.from(`${v}\0`, 'utf8')
      record.writeUInt32LE(size, col * 4)
      strings.push(b)
      size += b.length
    } else if (floats.includes(col)) record.writeFloatLE(v, col * 4)
    else record.writeInt32LE(v, col * 4)
  }
  const header = Buffer.alloc(20)
  header.write('WDBC', 0, 'latin1')
  header.writeUInt32LE(1, 4)
  header.writeUInt32LE(fields, 8)
  header.writeUInt32LE(fields * 4, 12)
  header.writeUInt32LE(size, 16)
  return new DbcFile(Buffer.concat([header, record, ...strings]))
}

describe('readSpellEntry', () => {
  it('has the 3.3.5 layout', () => {
    expect(SPELL_FIELD_COUNT).toBe(234)
    const dbc = spellDbc(
      {
        0: 20375, // id
        40: 1, // durationIndex
        71: 6, // effect[0]
        74: -1, // effectDieSides[0]
        77: 0.05, // effectRealPointsPerLevel[0]
        80: 9, // effectBasePoints[0]
        117: 21183, // effectTriggerSpell[1]
        122: 0x800000, // effectSpellClassMask[0][0]
        126: 4, // effectSpellClassMask[1][1]
        136: 'Seal of Command', // spellName (enUS)
        170: 'desc',
        208: 10, // spellFamilyName
        225: 2, // schoolMask
        232: 1234, // spellDescriptionVariableID
      },
      [77],
    )
    const e = readSpellEntry(dbc, 0)
    expect(e.id).toBe(20375)
    expect(e.effect).toEqual([6, 0, 0])
    expect(e.durationIndex).toBe(1)
    expect(e.effectDieSides).toEqual([-1, 0, 0])
    expect(e.effectBasePoints).toEqual([9, 0, 0])
    expect(e.effectRealPointsPerLevel).toEqual([0.05, 0, 0])
    expect(e.effectTriggerSpell).toEqual([0, 21183, 0])
    expect(e.effectSpellClassMask).toEqual([
      [0x800000, 0, 0],
      [0, 4, 0],
      [0, 0, 0],
    ])
    expect(e.spellName).toBe('Seal of Command')
    expect(e.description).toBe('desc')
    expect(e.spellFamilyName).toBe(10)
    expect(e.schoolMask).toBe(2)
    expect(e.spellDescriptionVariableID).toBe(1234)
    expect(e.rank).toBeUndefined()
    expect(e.manaCost).toBeUndefined()
    expect(spellEntryLinks(e)).toEqual([21183])
  })

  it('rejects a Spell.dbc with another layout', () => {
    const header = Buffer.alloc(20)
    header.write('WDBC', 0, 'latin1')
    header.writeUInt32LE(1, 4)
    header.writeUInt32LE(2, 8)
    header.writeUInt32LE(8, 12)
    header.writeUInt32LE(1, 16)
    const dbc = new DbcFile(Buffer.concat([header, Buffer.alloc(8), Buffer.from([0])]))
    expect(() => readSpellEntry(dbc, 0)).toThrow(/234/)
  })

  it('writes floats as their shortest decimal', () => {
    expect(float32(Math.fround(0.1333))).toBe(0.1333)
    expect(float32(Math.fround(1.5))).toBe(1.5)
  })
})

describe('buildSpellExport', () => {
  const book: Record<number, ExportedSpell> = {
    1: { id: 1, effectTriggerSpell: [2, 0, 0] },
    2: { id: 2, casterAuraSpell: 3 },
    3: { id: 3 },
    10: { id: 10 }, // linked to 1
    20: { id: 20 }, // not reached
    31: { id: 31 }, // rank 1 of a chain whose rank 2 (32) starts the walk
    32: { id: 32 },
  }
  const server = {
    linked: [
      { spell_trigger: -10, spell_effect: 1, type: 0, comment: 'x' },
      { spell_trigger: 20, spell_effect: 21, type: 0, comment: 'y' },
    ],
    ranks: [
      { first_spell_id: 31, spell_id: 31, rank: 1 },
      { first_spell_id: 31, spell_id: 32, rank: 2 },
    ],
    bonus: [
      { entry: 31, direct_bonus: 0.5, dot_bonus: 0, ap_bonus: 0, ap_dot_bonus: 0, comments: 'rank 1' },
      { entry: 20, direct_bonus: 1, dot_bonus: 0, ap_bonus: 0, ap_dot_bonus: 0, comments: '' },
    ],
    proc: [{ SpellId: -31, Chance: 10 }, { SpellId: 3, Chance: 0 }, { SpellId: 99, Chance: 5 }],
    groupMembers: [
      { id: 1, spell_id: 3 },
      { id: 1, spell_id: 4 },
      { id: 1, spell_id: -2 },
      { id: 2, spell_id: 5 },
      { id: 3, spell_id: 20 },
    ],
    groupRules: [
      { group_id: 1, stack_rule: 1, description: 'a' },
      { group_id: 3, stack_rule: 1, description: 'b' },
    ],
    overrides: [
      {
        ID: 2,
        Effect_1: 0,
        SpellName: '',
        Attributes: 64,
        Name_Lang_enUS: 'Holy Strength',
        Name_Lang_ruRU: 'UPDATE YOUR CLIENT!',
        Name_Lang_Mask: 16712190,
      },
    ],
  }
  const file = buildSpellExport([1, 32], (id) => book[id], server, 'abc')

  it('follows trigger spells, required auras and linked spells', () => {
    expect(Object.keys(file.spells).map(Number).sort((a, b) => a - b)).toEqual([1, 2, 3, 10, 32])
    expect(file.dataVersion).toBe('abc')
  })

  it('keeps the server rows for the spells, by any rank, without comments', () => {
    expect(file.server.linked).toEqual([{ spell_trigger: -10, spell_effect: 1, type: 0 }])
    expect(file.server.bonus).toEqual([{ entry: 31, direct_bonus: 0.5, dot_bonus: 0, ap_bonus: 0, ap_dot_bonus: 0 }])
    expect(file.server.proc).toEqual([{ SpellId: -31, Chance: 10 }, { SpellId: 3, Chance: 0 }])
    expect(file.server.ranks).toHaveLength(2)
    expect(file.server.overrides).toEqual([{ ID: 2, Attributes: 64, Name_Lang_enUS: 'Holy Strength' }])
    expect(file.server.scripts).toBeUndefined()
  })

  it("follows spell_pet_auras to the aura a spell puts on the pet, one way", () => {
    const pets = {
      petAuras: [
        { spell: 1, effectId: 1, pet: 0, aura: 40 },
        { spell: 41, effectId: 0, pet: 0, aura: 1 },
        { spell: 50, effectId: 0, pet: 0, aura: 51 },
      ],
    }
    const out = buildSpellExport([1], (id) => book[id] ?? (id >= 40 ? { id } : undefined), pets, '')
    expect(Object.keys(out.spells).map(Number).sort((a, b) => a - b)).toEqual([1, 2, 3, 40])
    expect(out.server.petAuras).toEqual([
      { spell: 1, effectId: 1, pet: 0, aura: 40 },
      { spell: 41, effectId: 0, pet: 0, aura: 1 },
    ])
  })

  it('keeps whole stacking groups, and the groups they name', () => {
    expect(file.server.groups?.members.map((r) => [r.id, r.spell_id])).toEqual([
      [1, 3],
      [1, 4],
      [1, -2],
      [2, 5],
    ])
    expect(file.server.groups?.rules).toEqual([{ group_id: 1, stack_rule: 1, description: 'a' }])
  })
  it("keeps SpellAffect.dbc's rows for the modifiers in the export, and none without the file", () => {
    const rows = [
      { modifier: 1, affected: 500 },
      { modifier: 32, affected: -40 },
      { modifier: 99, affected: 1 },
    ]
    expect(buildSpellExport([1, 32], (id) => book[id], server, 'abc', {}, [], rows).spellAffects).toEqual(rows.slice(0, 2))
    expect(file.spellAffects).toBeUndefined()
  })
})
