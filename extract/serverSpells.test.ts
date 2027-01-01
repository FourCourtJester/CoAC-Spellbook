import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { ClientData } from './clientData.ts'
import { DbcFile } from './dbc.ts'
import type { Row } from './dumpArchive.ts'
import { SPELL_FIELD_COUNT } from './spellEntry.ts'
import { floatBits, makeDbc } from './testDbc.ts'

const NAMES: Record<number, string> = {
  0: 'ID',
  136: 'Name_Lang_enUS',
  137: 'Name_Lang_koKR',
  153: 'NameSubtext_Lang_enUS',
  170: 'Description_Lang_enUS',
  187: 'AuraDescription_Lang_enUS',
}

/** A spell_dbc row: every column, in Spell.dbc's order, zero or empty but for `set`. */
function serverRow(set: Record<number, number | string>): Row {
  const row: Row = {}
  for (let i = 0; i < SPELL_FIELD_COUNT; i++) row[NAMES[i] ?? `column${i}`] = set[i] ?? (i >= 136 && i < 204 ? null : 0)
  return row
}

const PLACEHOLDER = 'UPDATE YOUR CLIENT!'

/**
 * Spirit Render as the client has it, a spell with a variable in its text, and one left alone. The
 * text at offset 0 is the placeholder, as in CoA's Spell.dbc, whose own blanks point elsewhere.
 */
function client(): ClientData {
  const dir = mkdtempSync(join(tmpdir(), 'client-'))
  const write = (name: string, buf: Buffer) => writeFileSync(join(dir, `${name}.dbc`), buf)
  write(
    'Spell',
    makeDbc(SPELL_FIELD_COUNT, [
      { 0: 570338, 71: 6, 77: floatBits(-0.5), 80: -22, 95: 123, 110: 126, 136: 'Spirit Render', 153: 'Rank 1', 170: 'Spell penetration by $s1.', 187: 'Piercing.' },
      { 0: 804001, 71: 6, 80: 9, 95: 23, 136: 'Soul Link', 153: '', 170: 'Links you for $<amount>.', 187: 'Linked.', 232: 7 },
      { 0: 100, 71: 6, 80: 4, 136: 'Charge', 153: '', 170: 'Charges for $s1.', 187: 'Charging.' },
    ], PLACEHOLDER),
  )
  write('SpellDescriptionVariables', makeDbc(2, [{ 0: 7, 1: '$amount=${$m1*2}' }]))
  for (const [name, fields] of [['SpellItemEnchantment', 38], ['ItemRandomProperties', 24], ['ItemSet', 53], ['SkillLineAbility', 14]] as const) {
    write(name, makeDbc(fields, []))
  }
  return new ClientData(dir)
}

describe('applyServerSpells', () => {
  it("replaces the client's row, its numbers and its text", () => {
    const c = client()
    expect(c.exportSpell(570338)!.text).toBe('Spell penetration by 51.')
    const counts = c.applyServerSpells(
      [serverRow({ 0: 570338, 71: 6, 80: 24, 95: 163, 110: 127, 136: 'Soul Render', 137: PLACEHOLDER, 229: 0.25 })],
      [{ ID: 570338, Description: 'Critical strike damage bonus by $s1%.', ToolTip: null }],
    )
    expect(counts).toEqual({ replaced: 1, added: 0, texts: 1 })
    const spell = c.exportSpell(570338)!
    expect(spell).toMatchObject({
      spellName: 'Soul Render',
      effectApplyAuraName: [163, 0, 0],
      effectBasePoints: [24, 0, 0],
      effectMiscValue: [127, 0, 0],
      effectBonusMultiplier: [0.25, 0, 0],
      rank: 'Rank 1',
      description: 'Critical strike damage bonus by $s1%.',
      toolTip: 'Piercing.',
    })
    expect(spell.effectRealPointsPerLevel).toBeUndefined()
    expect(spell.text).toBe('Critical strike damage bonus by 25%.')
    // The others are as they were.
    expect(c.exportSpell(100)).toEqual(client().exportSpell(100))
  })

  it('adds a spell the client lacks', () => {
    const c = client()
    expect(c.hasSpell(570340)).toBe(false)
    const row = serverRow({ 0: 570340, 71: 6, 77: -0.5, 80: -21, 95: 123, 136: 'Spirit Render', 170: 'Old.' })
    expect(c.applyServerSpells([row])).toEqual({ replaced: 0, added: 1, texts: 0 })
    expect(c.exportSpell(570340)).toMatchObject({
      id: 570340,
      spellName: 'Spirit Render',
      effectRealPointsPerLevel: [-0.5, 0, 0],
      effectBasePoints: [-21, 0, 0],
    })
  })

  it("leaves a text the server has empty out, not the client's placeholder", () => {
    const c = client()
    c.applyServerSpells([serverRow({ 0: 570340, 71: 6, 136: 'Spirit Render' })], [{ ID: 100, Description: '', ToolTip: 'Rushing.' }])
    const added = c.exportSpell(570340)!
    expect([added.rank, added.description, added.toolTip]).toEqual([undefined, undefined, undefined])
    const texted = c.exportSpell(100)!
    expect([texted.description, texted.toolTip]).toEqual([undefined, 'Rushing.'])
    expect(JSON.stringify([added, texted])).not.toContain(PLACEHOLDER)
  })

  it("keeps the client's texts, and what they need, where the server's row has none", () => {
    const c = client()
    const before = c.exportSpell(804001)!
    c.applyServerSpells([serverRow({ 0: 804001, 71: 6, 80: 9, 95: 226 })])
    const after = c.exportSpell(804001)!
    expect(after.effectApplyAuraName).toEqual([226, 0, 0])
    expect([after.spellName, after.description, after.toolTip, after.text]).toEqual([before.spellName, before.description, before.toolTip, before.text])
  })

  it("keeps the client's decimal where the server's row stores its bits as a number", () => {
    const c = client()
    c.applyServerSpells([serverRow({ 0: 570338, 77: 1065350000, 80: -22 })])
    expect(c.exportSpell(570338)!.effectRealPointsPerLevel).toEqual([-0.5, 0, 0])
  })

  it('takes a description for a spell with no row, and skips one for no spell', () => {
    const c = client()
    const texts: Row[] = [
      { ID: 100, Description: 'Rushes for $s1.', ToolTip: 'Rushing.' },
      { ID: 999999, Description: 'Nothing.', ToolTip: '' },
    ]
    expect(c.applyServerSpells(undefined, texts)).toEqual({ replaced: 0, added: 0, texts: 1 })
    expect(c.exportSpell(100)).toMatchObject({ description: 'Rushes for $s1.', toolTip: 'Rushing.', effectBasePoints: [4, 0, 0] })
    expect(c.hasSpell(999999)).toBe(false)
  })

  it('changes nothing without the tables', () => {
    const c = client()
    expect(c.applyServerSpells()).toEqual({ replaced: 0, added: 0, texts: 0 })
    expect(c.exportSpell(570338)).toEqual(client().exportSpell(570338))
  })

  it("refuses a table whose columns aren't Spell.dbc's", () => {
    const row = serverRow({ 0: 100 })
    delete row.column5
    expect(() => client().applyServerSpells([row])).toThrow(/no longer Spell.dbc's fields/)
  })
})

describe('DbcFile.withRows', () => {
  it('copes with a file that has no strings', () => {
    const header = makeDbc(2, []).subarray(0, 20)
    header.writeUInt32LE(0, 16)
    const file = new DbcFile(Buffer.from(header)).withRows(new Map([[5, new Map([[1, 'five']])], [6, new Map([[1, '']])]]))
    expect([...file.index()]).toEqual([[5, 0], [6, 1]])
    expect([file.string(0, 1), file.string(1, 1)]).toEqual(['five', ''])
  })
})
