import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { readClassClientInfo } from './classClient.ts'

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
