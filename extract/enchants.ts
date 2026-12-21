/**
 * Enchants players can put on their gear: the spells that enchant an item permanently (Spell.dbc
 * effect 53), from enchanting, armor kits, ZG's arcanums and signets, scopes. What each gives comes
 * from its SpellItemEnchantment: plain stats and resistances, and, on CoAC, mostly equip spells
 * whose auras grow with the player's level ("+15 Hit Rating" at 70 is 13 at 60).
 */
import { RESISTANCES, STAT_KEYS, type Enchant, type Resistance, type StatKey, type TalentEffect } from '../../src/data/schema.ts'
import type { ClientData, EnchantSpell } from './clientData.ts'
import { enchantHitProc, type EnchantProcRow } from './procs.ts'
import { effectToStats } from './talents.ts'

const ENCHANT_TYPE_COMBAT_SPELL = 1
export const ENCHANT_TYPE_EQUIP_SPELL = 3
const ENCHANT_TYPE_RESISTANCE = 4
const ENCHANT_TYPE_STAT = 5
const ENCHANT_TYPE_USE_SPELL = 7
const SPELL_EFFECT_APPLY_AURA = 6
/** MOD_REGEN: health every 5 seconds, like an item's health regeneration. */
const AURA_MOD_REGEN = 84
const PRIMARY = ['strength', 'agility', 'stamina', 'intellect', 'spirit'] as const

/** What an enchant gives, before its sources and phase. */
export type EnchantEffects = Pick<Enchant, 'stats' | 'armor' | 'resistances' | 'spells' | 'procs' | 'partial'>

/**
 * An aura effect as an item would carry it: points of a stat, armor or a resistance. Percentages,
 * chances and anything conditional aren't item stats: undefined.
 */
function asItemStat(e: TalentEffect): { stat: StatKey } | { armor: true } | { resistance: Resistance } | { all: true } | undefined {
  if (e.percent || e.from || e.notCounted || e.special) return undefined
  if (e.target === 'allStats') return { all: true }
  if (e.target === 'armor') return { armor: true }
  if (e.target.endsWith('Resistance')) {
    const r = e.target.slice(0, -'Resistance'.length) as Resistance
    return RESISTANCES.includes(r) ? { resistance: r } : undefined
  }
  const stats = new Set<string>(Object.values(STAT_KEYS))
  return stats.has(e.target) ? { stat: e.target as StatKey } : undefined
}

/** What an always-on equip spell gives, as item stats. */
export interface EquipSpellStats {
  stats: Partial<Record<StatKey, number>>
  armor?: number
  resistances?: Partial<Record<Resistance, number>>
  /** Some of its auras aren't item stats (a percentage, a proc, a condition). */
  partial?: true
  /** Some of its auras are. */
  counted: boolean
}

/**
 * An equip spell's auras (an enchantment's, a set bonus's) as item stats at the player's `level`,
 * as the server applies them while the item is worn.
 */
export function equipSpellStats(client: Pick<ClientData, 'spellEffects'>, spell: number, level: number): EquipSpellStats {
  const out: EquipSpellStats = { stats: {}, counted: false }
  const addStat = (k: StatKey, v: number) => (out.stats[k] = (out.stats[k] ?? 0) + v)
  const always = { passive: true, stances: 0, itemClass: -1, itemSubClassMask: 0 }
  for (const e of client.spellEffects(spell, level)) {
    if (e.effect !== SPELL_EFFECT_APPLY_AURA) continue
    const effects: TalentEffect[] =
      e.aura === AURA_MOD_REGEN ? [{ target: 'healthRegen', value: e.value }] : effectToStats(e.aura, e.misc, e.value, always, e.miscB, spell)
    if (!effects.length) {
      out.partial = true
      continue
    }
    for (const fx of effects) {
      const as = asItemStat(fx)
      if (!as) out.partial = true
      else if ('all' in as) PRIMARY.forEach((k) => addStat(k, fx.value))
      else if ('armor' in as) out.armor = (out.armor ?? 0) + fx.value
      else if ('resistance' in as) (out.resistances ??= {})[as.resistance] = (out.resistances[as.resistance] ?? 0) + fx.value
      else addStat(as.stat, fx.value)
      out.counted ||= !!as
    }
  }
  return out
}

/**
 * The stats an enchantment gives a character at `level`, and how often its chance-on-hit spells
 * proc (`procRow` is its spell_enchant_proc_data row).
 */
export function enchantEffects(
  client: ClientData,
  enchantment: number,
  level: number,
  procRow?: EnchantProcRow,
): EnchantEffects | undefined {
  const info = client.enchantmentEffects(enchantment)
  if (!info) return undefined
  const out: EnchantEffects = { stats: {} }
  const addStat = (k: StatKey, v: number) => (out.stats[k] = (out.stats[k] ?? 0) + v)
  const addResistance = (r: Resistance, v: number) => {
    out.resistances ??= {}
    out.resistances[r] = (out.resistances[r] ?? 0) + v
  }
  const addSpell = (id: number) => {
    out.spells ??= []
    if (!out.spells.includes(id)) out.spells.push(id)
  }
  for (const { type, amount, arg } of info.effects) {
    if (type === ENCHANT_TYPE_STAT) {
      const key = STAT_KEYS[arg as keyof typeof STAT_KEYS] as StatKey | undefined
      // CoAC leaves a zero stat beside the equip spell that does the work.
      if (key && amount) addStat(key, amount)
    } else if (type === ENCHANT_TYPE_RESISTANCE) {
      if (!amount) continue
      // Schools: 0 armor, 1 holy ... 6 arcane.
      if (arg === 0) out.armor = (out.armor ?? 0) + amount
      else if (RESISTANCES[arg - 1]) addResistance(RESISTANCES[arg - 1]!, amount)
    } else if (type === ENCHANT_TYPE_EQUIP_SPELL && arg) {
      const named = client.spellStat(arg)
      if (named) {
        addStat(named.stat, named.value)
        continue
      }
      const spell = equipSpellStats(client, arg, level)
      for (const [k, v] of Object.entries(spell.stats) as [StatKey, number][]) addStat(k, v)
      if (spell.armor) out.armor = (out.armor ?? 0) + spell.armor
      for (const [r, v] of Object.entries(spell.resistances ?? {}) as [Resistance, number][]) addResistance(r, v)
      if (spell.partial) {
        out.partial = true
        if (!spell.counted) addSpell(arg)
      }
    } else if ((type === ENCHANT_TYPE_COMBAT_SPELL || type === ENCHANT_TYPE_USE_SPELL) && arg) {
      // A chance on hit (Crusader) or a use: listed, not counted.
      out.partial = true
      addSpell(arg)
      if (type === ENCHANT_TYPE_COMBAT_SPELL) (out.procs ??= {})[arg] = enchantHitProc(amount, procRow)
    } else if (type) {
      // Weapon damage, totems...: in the enchant's text only.
      out.partial = true
    }
  }
  return out
}

/** Enchant spells as crafts making a stand-in item (minus the spell ID), for the source resolver. */
export function enchantCrafts(spells: EnchantSpell[]): { spell: number; item: number; skillLine?: number; reagents: { id: number; count: number }[] }[] {
  return spells.map((s) => ({ spell: s.spell, item: -s.spell, skillLine: s.skillLine, reagents: s.reagents }))
}

const ITEM_CLASS_WEAPON = 2
const ITEM_CLASS_ARMOR = 4
/** Fishing poles: a weapon subclass no gear slot holds. */
const WEAPON_FISHING_POLE = 1 << 20

/**
 * Whether an enchant goes on gear a character wears: armor, or weapons other than fishing poles.
 * The profession upgrade kits CoAC uses to raise a craft's quality take no item class (-1).
 */
export function enchantsGear(s: EnchantSpell): boolean {
  if (s.itemClass === ITEM_CLASS_ARMOR) return true
  return s.itemClass === ITEM_CLASS_WEAPON && (s.itemSubClassMask <= 0 || (s.itemSubClassMask & ~WEAPON_FISHING_POLE) !== 0)
}

/** An enchantment's text without the client's colour codes (|cff0066ff+3 Spirit|r). */
export function enchantText(name: string): string {
  return name.replace(/\|c[0-9a-f]{8}/gi, '').replace(/\|r/g, '').trim()
}

/**
 * The text an enchant shows: its enchantment's name, unless that names a different stat than the
 * equip spell doing the work. CoAC's data swaps two: Draconic Might's enchantment reads "+6 Agility"
 * though its spell, like its recipe, gives +5 Strength, and Blazing's the other way round. Then the
 * spell's name ("+5 Strength") is what the enchant gives.
 */
export function enchantShownText(name: string, equipSpellNames: (string | undefined)[]): string {
  const text = enchantText(name)
  const statLine = (s: string) => /^\+\d+ ([a-z ]+?)\.?$/i.exec(s)?.[1]?.toLowerCase()
  const said = statLine(text)
  if (!said || equipSpellNames.length !== 1 || !equipSpellNames[0]) return text
  // "+5 Spirit (Scaling, 20)", "+3 Stamina (base)": the same line with a note.
  const spell = enchantText(equipSpellNames[0]).replace(/\s*\([^)]*\)$/, '')
  const does = statLine(spell)
  return does && does !== said ? spell : text
}

/** The items an enchant takes, as Enchant keeps them: armor (4) or weapons (2) and the masks that narrow them. */
export function enchantTarget(s: EnchantSpell): Pick<Enchant, 'itemClass' | 'subclassMask' | 'inventoryTypeMask'> {
  return {
    itemClass: s.itemClass,
    ...(s.itemSubClassMask > 0 && { subclassMask: s.itemSubClassMask }),
    ...(s.inventoryTypeMask > 0 && { inventoryTypeMask: s.inventoryTypeMask }),
  }
}
