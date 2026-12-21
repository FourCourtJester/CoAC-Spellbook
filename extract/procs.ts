/**
 * How often the server casts procs, for simulators: an item's chance on hit
 * (Player::CastItemCombatSpell), an enchant's chance on hit (the same function, with
 * spell_enchant_proc_data), and an aura that procs (SpellMgr::LoadSpellProcs, Aura::CalcProcChance).
 */
import type { AuraProc, ProcRate } from '../../src/data/schema.ts'
import type { SpellProcInfo } from './clientData.ts'
import type { Row, TableSource } from './dumpArchive.ts'

export const ITEM_SPELLTRIGGER_CHANCE_ON_HIT = 2

/**
 * Auras the server treats as able to proc (SpellMgr.cpp, isTriggerAura): a spell without a
 * spell_proc row gets a proc entry from Spell.dbc only when it has one of these and proc flags.
 */
const TRIGGER_AURAS = new Set([
  4, 5, 7, 10, 12, 13, 14, 16, 22, 26, 28, 40, 42, 43, 56, 57, 65, 72, 73, 74, 87, 99, 107, 108, 111, 112, 138, 184, 223, 225, 231,
  262,
])

/** A spell_proc row's rate: what LoadSpellProcs reads besides the event filters. */
export interface SpellProcRow {
  procFlags: number
  ppm: number
  chance: number
  cooldown: number
  charges: number
}

/** A spell_enchant_proc_data row: a chance or PPM that replaces the enchantment's own. */
export interface EnchantProcRow {
  customChance: number
  ppm: number
}

function num(v: unknown): number {
  return typeof v === 'number' ? v : Number(v ?? 0)
}

/** Float columns hold values like 3.5; drop single-precision noise if a dump has it. */
function clean(v: number): number {
  return Math.round(v * 10000) / 10000
}

/**
 * spell_proc, by spell ID; undefined when the world data doesn't have the table. A negative ID
 * means every rank of the spell; only the rank it names is kept (item procs have no ranks).
 */
export async function readSpellProcs(archive: TableSource): Promise<Map<number, SpellProcRow> | undefined> {
  if (!archive.has('spell_proc')) return undefined
  const out = new Map<number, SpellProcRow>()
  await archive.readTable('spell_proc', (row: Row) => {
    out.set(Math.abs(num(row.SpellId)), {
      procFlags: num(row.ProcFlags),
      ppm: clean(num(row.ProcsPerMinute)),
      chance: clean(num(row.Chance)),
      cooldown: num(row.Cooldown),
      charges: num(row.Charges),
    })
  })
  return out
}

/** spell_enchant_proc_data, by enchantment ID; undefined when the world data doesn't have the table. */
export async function readEnchantProcs(archive: TableSource): Promise<Map<number, EnchantProcRow> | undefined> {
  if (!archive.has('spell_enchant_proc_data')) return undefined
  const out = new Map<number, EnchantProcRow>()
  await archive.readTable('spell_enchant_proc_data', (row: Row) => {
    out.set(num(row.entry), { customChance: num(row.customChance), ppm: clean(num(row.PPMChance)) })
  })
  return out
}

/**
 * An item's chance-on-hit spell: its PPM rate when the item has one, otherwise the spell's proc
 * chance, which CoAC turns into the weapon chance when it is 100 or more. The cast honours the
 * item's spell cooldowns, or the spell's own when the item gives none (both negative).
 */
export function itemHitProc(
  item: { ppmRate: number; cooldown: number; categoryCooldown: number },
  spell: SpellProcInfo | undefined,
): ProcRate | undefined {
  if (!spell) return undefined
  const rate: ProcRate =
    item.ppmRate > 0 ? { ppm: clean(item.ppmRate) } : spell.procChance >= 100 ? { weapon: true } : { chance: spell.procChance }
  const own = item.cooldown >= 0 || item.categoryCooldown >= 0
  const cooldown = own ? Math.max(item.cooldown, item.categoryCooldown, 0) : Math.max(spell.recoveryTime, spell.categoryRecoveryTime)
  if (cooldown > 0) rate.cooldown = cooldown
  return rate
}

/**
 * An enchantment's chance-on-hit effect: spell_enchant_proc_data's PPM, then its chance, then the
 * enchantment's own amount as a chance, and the weapon chance when that is 0.
 */
export function enchantHitProc(amount: number, override: EnchantProcRow | undefined): ProcRate {
  if (override?.ppm) return { ppm: override.ppm }
  if (override?.customChance) return { chance: override.customChance }
  return amount ? { chance: amount } : { weapon: true }
}

/**
 * How an aura procs, the way LoadSpellProcs builds its entry: from the spell_proc row, with
 * Spell.dbc's flags, charges and chance where the row leaves them 0; or, without a row, from
 * Spell.dbc alone when the spell has an aura that can proc. Undefined when it doesn't proc.
 */
export function auraProc(spell: SpellProcInfo, auras: number[], row: SpellProcRow | undefined): AuraProc | undefined {
  let proc: AuraProc
  if (row) {
    const procFlags = row.procFlags || spell.procFlags
    if (!procFlags) return undefined
    proc = row.ppm ? { ppm: row.ppm, procFlags } : { chance: row.chance || spell.procChance, procFlags }
    if (row.cooldown > 0) proc.cooldown = row.cooldown
    const charges = row.charges || spell.procCharges
    if (charges) proc.charges = charges
  } else {
    if (!spell.procFlags || !auras.some((a) => TRIGGER_AURAS.has(a))) return undefined
    proc = { chance: spell.procChance, procFlags: spell.procFlags }
    if (spell.procCharges) proc.charges = spell.procCharges
  }
  return proc
}
