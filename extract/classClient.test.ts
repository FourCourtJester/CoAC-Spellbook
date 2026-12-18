import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { readClassClientInfo, specRole } from './classClient.ts'

/** A one-field float DBC, as the gt tables are. */
function floatDbc(values: number[]): Buffer {
  const header = Buffer.alloc(20)
  header.write('WDBC', 0)
  header.writeUInt32LE(values.length, 4)
  header.writeUInt32LE(1, 8)
  header.writeUInt32LE(4, 12)
  header.writeUInt32LE(1, 16)
  const body = Buffer.alloc(values.length * 4)
  values.forEach((v, i) => body.writeFloatLE(v, i * 4))
  return Buffer.concat([header, body, Buffer.from('\0')])
}

describe('crit tables', () => {
  it("reads a class's base crit and crit per point at a level, in percent", () => {
    const dir = mkdtempSync(join(tmpdir(), 'crit-'))
    // Two classes, 100 levels each; class 2 at level 60 is row 159.
    const ratio = (v: number) => Array.from({ length: 200 }, (_, i) => (i === 159 ? v : 0.001))
    writeFileSync(join(dir, 'gtChanceToSpellCrit.dbc'), floatDbc(ratio(0.0001)))
    writeFileSync(join(dir, 'gtChanceToSpellCritBase.dbc'), floatDbc([0.01, 0.0185]))
    writeFileSync(join(dir, 'gtChanceToMeleeCrit.dbc'), floatDbc(ratio(0.0005)))
    writeFileSync(join(dir, 'gtChanceToMeleeCritBase.dbc'), floatDbc([0, 0.05]))
    const crit = readClassClientInfo(dir).crit!
    expect(crit(2, 60)).toEqual({ spell: { base: 1.85, perPoint: 0.01 }, melee: { base: 5, perPoint: 0.05 } })
    expect(crit(3, 60)).toEqual({})
  })

  it('keeps the base chance of a class without a ratio for the stat', () => {
    const dir = mkdtempSync(join(tmpdir(), 'crit-'))
    writeFileSync(join(dir, 'gtChanceToSpellCrit.dbc'), floatDbc(Array.from({ length: 100 }, () => 0)))
    writeFileSync(join(dir, 'gtChanceToSpellCritBase.dbc'), floatDbc([0.02]))
    expect(readClassClientInfo(dir).crit!(1, 60)).toEqual({ spell: { base: 2, perPoint: 0 } })
  })

  it('leaves crit out without the files', () => {
    expect(readClassClientInfo(mkdtempSync(join(tmpdir(), 'none-'))).crit).toBeUndefined()
  })
})

/** A DBC of 4-byte fields: numbers as they are, strings as offsets into the string block. */
function dbc(fields: number, rows: Record<number, number | string>[]): Buffer {
  const strings: Buffer[] = [Buffer.from('\0')]
  let size = 1
  const offset = (text: string) => {
    const at = size
    strings.push(Buffer.from(`${text}\0`))
    size += Buffer.byteLength(text) + 1
    return at
  }
  const body = Buffer.alloc(rows.length * fields * 4)
  rows.forEach((row, r) => {
    for (const [c, v] of Object.entries(row)) body.writeUInt32LE(typeof v === 'string' ? offset(v) : v, (r * fields + Number(c)) * 4)
  })
  const header = Buffer.alloc(20)
  header.write('WDBC', 0)
  header.writeUInt32LE(rows.length, 4)
  header.writeUInt32LE(fields, 8)
  header.writeUInt32LE(fields * 4, 12)
  header.writeUInt32LE(size, 16)
  return Buffer.concat([header, body, ...strings])
}

describe('spec roles', () => {
  it('ranks support over tank and healer, and damage last', () => {
    expect(specRole({ melee: true, support: true })).toBe('support')
    expect(specRole({ tank: true })).toBe('tank')
    expect(specRole({ healer: true })).toBe('healer')
    expect(specRole({ melee: true, caster: true })).toBe('damage')
    expect(specRole({})).toBeUndefined()
  })

  it("reads each spec's role from ChrSpecs.dbc's flags", () => {
    const dir = mkdtempSync(join(tmpdir(), 'specs-'))
    const spec = (id: number, name: string, flags: number[]) => ({
      0: id,
      1: 'GUARDIAN',
      29: name,
      63: id,
      ...Object.fromEntries(flags.map((c) => [c, 1])),
    })
    writeFileSync(
      join(dir, 'ChrSpecs.dbc'),
      dbc(65, [spec(19, 'Gladiator', [11]), spec(20, 'Inspiration', [11, 16]), spec(21, 'Vanguard', [14]), spec(22, 'Odd', [])]),
    )
    const specs = readClassClientInfo(dir).specs.get('GUARDIAN')!
    expect(specs.map((s) => [s.name, s.role])).toEqual([
      ['Gladiator', 'damage'],
      ['Inspiration', 'support'],
      ['Vanguard', 'tank'],
      ['Odd', undefined],
    ])
  })
})
