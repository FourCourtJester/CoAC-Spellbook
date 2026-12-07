import { describe, expect, it } from 'vitest'
import type { SpellProcInfo } from './clientData.ts'
import type { Row, TableSource } from './dumpArchive.ts'
import { auraProc, enchantHitProc, itemHitProc, readEnchantProcs, readSpellProcs } from './procs.ts'

const spell = (over: Partial<SpellProcInfo> = {}): SpellProcInfo => ({
  procFlags: 0,
  procChance: 0,
  procCharges: 0,
  recoveryTime: 0,
  categoryRecoveryTime: 0,
  ...over,
})

function archive(tables: Record<string, Row[]>): TableSource {
  return {
    has: (t: string) => t in tables,
    readTable: async (t: string, onRow: (r: Row) => void) => {
      tables[t]!.forEach(onRow)
      return { columns: [], rows: tables[t]!.length }
    },
  } as unknown as TableSource
}

describe('reading proc tables', () => {
  it('keys spell_proc by spell, a negative ID by its rank', async () => {
    const rows = await readSpellProcs(
      archive({
        spell_proc: [
          { SpellId: 21919, ProcFlags: 0, ProcsPerMinute: 0, Chance: 0, Cooldown: 0, Charges: 0 },
          { SpellId: -12846, ProcFlags: 20, ProcsPerMinute: 3.4999999, Chance: 0, Cooldown: 6000, Charges: 2 },
        ],
      }),
    )
    expect(rows?.get(12846)).toEqual({ procFlags: 20, ppm: 3.5, chance: 0, cooldown: 6000, charges: 2 })
    expect(rows?.has(21919)).toBe(true)
  })

  it('keys spell_enchant_proc_data by enchantment', async () => {
    const rows = await readEnchantProcs(archive({ spell_enchant_proc_data: [{ entry: 1900, customChance: 0, PPMChance: 1, procEx: 0 }] }))
    expect(rows?.get(1900)).toEqual({ customChance: 0, ppm: 1 })
  })

  it('is undefined without the tables', async () => {
    expect(await readSpellProcs(archive({}))).toBeUndefined()
    expect(await readEnchantProcs(archive({}))).toBeUndefined()
  })
})

describe('item chance on hit', () => {
  const none = { ppmRate: 0, cooldown: -1, categoryCooldown: -1 }

  it("uses the item's PPM first", () => {
    expect(itemHitProc({ ...none, ppmRate: 1.5 }, spell({ procChance: 100 }))).toEqual({ ppm: 1.5 })
  })

  it('turns a chance of 100 or more into the weapon chance, and keeps a lower one', () => {
    expect(itemHitProc(none, spell({ procChance: 101 }))).toEqual({ weapon: true })
    expect(itemHitProc(none, spell({ procChance: 5 }))).toEqual({ chance: 5 })
  })

  it("takes the item's cooldowns, or the spell's when the item gives none", () => {
    const cd = spell({ procChance: 5, recoveryTime: 30000, categoryRecoveryTime: 45000 })
    expect(itemHitProc(none, cd)).toEqual({ chance: 5, cooldown: 45000 })
    expect(itemHitProc({ ...none, cooldown: 0 }, cd)).toEqual({ chance: 5 })
    expect(itemHitProc({ ...none, categoryCooldown: 10000 }, cd)).toEqual({ chance: 5, cooldown: 10000 })
  })

  it('is undefined for a spell the client lacks', () => {
    expect(itemHitProc(none, undefined)).toBeUndefined()
  })
})

describe('enchant chance on hit', () => {
  it("prefers spell_enchant_proc_data's PPM, then its chance, then the enchantment's amount", () => {
    expect(enchantHitProc(10, { ppm: 1, customChance: 30 })).toEqual({ ppm: 1 })
    expect(enchantHitProc(10, { ppm: 0, customChance: 30 })).toEqual({ chance: 30 })
    expect(enchantHitProc(10, undefined)).toEqual({ chance: 10 })
    expect(enchantHitProc(0, undefined)).toEqual({ weapon: true })
  })
})

describe('aura procs', () => {
  const PROC_TRIGGER_SPELL = 42
  const MOD_STAT = 29

  it('builds an entry from Spell.dbc for an aura that can proc', () => {
    expect(auraProc(spell({ procFlags: 20, procChance: 2, procCharges: 3 }), [PROC_TRIGGER_SPELL], undefined)).toEqual({
      procFlags: 20,
      chance: 2,
      charges: 3,
    })
  })

  it("skips a spell that doesn't proc", () => {
    expect(auraProc(spell({ procFlags: 20, procChance: 2 }), [MOD_STAT], undefined)).toBeUndefined()
    expect(auraProc(spell({ procChance: 2 }), [PROC_TRIGGER_SPELL], undefined)).toBeUndefined()
  })

  it("takes spell_proc's PPM, chance and cooldown, with Spell.dbc's where the row has 0", () => {
    const dbc = spell({ procFlags: 20, procChance: 2, procCharges: 1 })
    const row = { procFlags: 0, ppm: 0, chance: 0, cooldown: 0, charges: 0 }
    expect(auraProc(dbc, [MOD_STAT], { ...row, ppm: 2, cooldown: 1000 })).toEqual({ ppm: 2, procFlags: 20, cooldown: 1000, charges: 1 })
    expect(auraProc(dbc, [MOD_STAT], { ...row, procFlags: 4, chance: 10, charges: 5 })).toEqual({ chance: 10, procFlags: 4, charges: 5 })
    expect(auraProc(dbc, [MOD_STAT], row)).toEqual({ chance: 2, procFlags: 20, charges: 1 })
    expect(auraProc(spell(), [MOD_STAT], row)).toBeUndefined()
  })
})
