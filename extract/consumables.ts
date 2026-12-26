/**
 * Consumables whose buffs change stats: flasks and elixirs, food, and weapon oils and stones. Which
 * of them stack is the server's spell_group table (SpellMgr): group 1 is the battle elixirs, group 2
 * the guardian elixirs, a flask is in both, and group 1001 is CoAC's Well Fed (the High-Risk foods'
 * buffs aren't in it, and are found by what they do). A weapon oil or stone
 * enchants the weapon for a while (Spell.dbc effect 54), one per hand. A coating one class makes
 * for itself (the Ranger's Weapon Crafts, trade goods) is kept for its chance on hit alone.
 */
import { STAT_KEYS, RESISTANCES, type ConsumableKind, type StatKey, type TalentEffect } from '../schema/schema.ts'
import type { ClientData } from './clientData.ts'
import type { Row, TableSource } from './dumpArchive.ts'
import { effectToStats } from './talents.ts'

const ITEM_CLASS_CONSUMABLE = 0
const ITEM_CLASS_WEAPON = 2
const ITEM_CLASS_TRADE_GOODS = 7
/** Spell.dbc's EquippedItemClass when a spell names none. */
const ANY_ITEM_CLASS = -1
const SUBCLASS_ELIXIR = 2
const SUBCLASS_FLASK = 3
const SUBCLASS_FOOD = 5
const SPELL_EFFECT_APPLY_AURA = 6
const SPELL_EFFECT_TRIGGER_SPELL = 64
const SPELL_EFFECT_ENCHANT_ITEM_TEMPORARY = 54
const AURA_PERIODIC_TRIGGER_SPELL = 23
/** MOD_REGEN: health every 5 seconds. */
const AURA_MOD_REGEN = 84
const GROUP_BATTLE = 1
const GROUP_GUARDIAN = 2
const GROUP_WELL_FED = 1001
const ENCHANT_TYPE_COMBAT_SPELL = 1
const ENCHANT_TYPE_EQUIP_SPELL = 3
const ENCHANT_TYPE_RESISTANCE = 4
const ENCHANT_TYPE_STAT = 5
/** A fishing pole: lures enchant it. */
const WEAPON_FISHING_POLE = 1 << 20
/** Spells from here on are CoAC's own: the stock client's end at 80864. */
const FIRST_COAC_SPELL = 100000
/** How deep food's spells are followed to its Well Fed buff (Refreshment, then Food, then Well Fed). */
const MAX_TRIGGER_DEPTH = 3

/** A buff is on while it lasts: its auras count like a passive's. */
const ALWAYS = { passive: true, stances: 0, itemClass: -1, itemSubClassMask: 0 }

/** Each spell's groups in spell_group. Empty when the table isn't in the archive. */
export async function readSpellGroups(archive: TableSource): Promise<Map<number, number[]>> {
  const groups = new Map<number, number[]>()
  if (!archive.has('spell_group')) return groups
  await archive.readTable('spell_group', (row) => {
    const spell = Number(row.spell_id)
    // A negative spell_id names another group: nested groups don't hold consumables.
    if (spell <= 0) return
    const list = groups.get(spell) ?? []
    list.push(Number(row.id))
    groups.set(spell, list)
  })
  return groups
}

/** What a consumable item does, before its sources. */
export interface ConsumableEffects {
  kind: ConsumableKind
  /** The buff's spell (the Well Fed for food); the temporary enchant's spell for a weapon oil. */
  spell: number
  effects: TalentEffect[]
  /** Weapon oils and stones: the weapons they go on (bits 1 << subclass); any when missing. */
  weapons?: number
  /** Weapon oils and stones: the temporary SpellItemEnchantment. */
  enchantment?: number
}

/** The stat effects of a buff's auras at `level`. */
function buffEffects(client: ClientData, spell: number, level: number): TalentEffect[] {
  return client.spellEffects(spell, level).flatMap((e) => {
    if (e.effect !== SPELL_EFFECT_APPLY_AURA) return []
    if (e.aura === AURA_MOD_REGEN) return e.value > 0 ? [{ target: 'healthRegen' as const, value: e.value }] : []
    return effectToStats(e.aura, e.misc, e.value, ALWAYS, e.miscB, spell)
  })
}

/** The spells `spell` sets off, at once or while its aura lasts. */
function triggered(client: ClientData, spell: number): number[] {
  return client.spellEffects(spell).flatMap((e) =>
    (e.effect === SPELL_EFFECT_TRIGGER_SPELL || e.aura === AURA_PERIODIC_TRIGGER_SPELL) && e.triggerSpell && e.triggerSpell !== spell
      ? [e.triggerSpell]
      : [],
  )
}

/** The first spell in `group` that `spell` is or leads to, through its triggered spells. */
function findInGroup(client: ClientData, groups: Map<number, number[]>, spell: number, group: number, depth = 0): number | undefined {
  if (groups.get(spell)?.includes(group)) return spell
  if (depth >= MAX_TRIGGER_DEPTH) return undefined
  for (const next of triggered(client, spell)) {
    const found = findInGroup(client, groups, next, group, depth + 1)
    if (found) return found
  }
  return undefined
}

/**
 * The buff of a food whose spells are CoAC's own. The server's Well Fed group lists the stock buffs
 * and the ones CoAC added at stock ids, but not those of the High-Risk foods (Fused Living Soup).
 * It's the first spell, from the food's on, that is named Well Fed or gives a stat other than
 * regeneration, which eating and drinking give by themselves.
 */
function ownFoodBuff(client: ClientData, spell: number, level: number, depth = 0): number | undefined {
  if (spell < FIRST_COAC_SPELL) return undefined
  const stats = buffEffects(client, spell, level).filter((e) => e.target !== 'healthRegen' && e.target !== 'manaRegen')
  if (client.spellName(spell) === 'Well Fed' || useful(stats)) return spell
  if (depth >= MAX_TRIGGER_DEPTH) return undefined
  for (const next of triggered(client, spell)) {
    const found = ownFoodBuff(client, next, level, depth + 1)
    if (found) return found
  }
  return undefined
}

/** What a temporary weapon enchantment gives at `level`: its stats and its equip spells' auras. */
function weaponEnchantEffects(client: ClientData, enchantment: number, level: number): TalentEffect[] {
  const info = client.enchantmentEffects(enchantment)
  if (!info) return []
  return info.effects.flatMap(({ type, amount, arg }): TalentEffect[] => {
    if (type === ENCHANT_TYPE_STAT) {
      const key = STAT_KEYS[arg as keyof typeof STAT_KEYS] as StatKey | undefined
      return key && amount ? [{ target: key, value: amount }] : []
    }
    if (type === ENCHANT_TYPE_RESISTANCE) {
      if (!amount) return []
      if (arg === 0) return [{ target: 'armor', value: amount }]
      const r = RESISTANCES[arg - 1]
      return r ? [{ target: `${r}Resistance`, value: amount }] : []
    }
    if (type === ENCHANT_TYPE_EQUIP_SPELL && arg) {
      const named = client.spellStat(arg)
      return named ? [{ target: named.stat, value: named.value }] : buffEffects(client, arg, level)
    }
    // Weapon damage, a chance on hit: in the item's text only.
    return []
  })
}

/** A buff counts if any of its effects is one the planner counts, or lists by school. */
const useful = (effects: TalentEffect[]) =>
  effects.some((e) => e.target !== 'other' && (!e.notCounted || e.notCounted === 'school'))

/**
 * What a consumable (an item_template row) does for stats at `level`, if it's one the planner
 * offers: a flask, a battle or guardian elixir, food with a Well Fed buff, or an oil or stone for
 * weapons. A weapon coating only one class can use whose enchantment has a chance on hit counts
 * though it gives no stats: simulators play the proc out (the Ranger's Weapon Crafts, which are
 * trade goods, not consumables).
 */
export function consumableEffects(
  client: ClientData,
  groups: Map<number, number[]>,
  row: Row,
  level: number,
): ConsumableEffects | undefined {
  const itemClass = Number(row.class)
  if (itemClass !== ITEM_CLASS_CONSUMABLE && itemClass !== ITEM_CLASS_TRADE_GOODS) return undefined
  const subclass = Number(row.subclass)
  const spell = Number(row.spellid_1)
  if (!spell) return undefined

  const effects = client.spellEffects(spell)
  const enchant = effects.find((e) => e.effect === SPELL_EFFECT_ENCHANT_ITEM_TEMPORARY)
  if (enchant) {
    const req = client.spellRequirements(spell)
    // Weapons only: not Runes of Warding (chest), insoles (feet) or fishing lures. Brilliant Wizard
    // Oil names no item class at all (-1): it goes on a weapon like the others.
    if (!req || (req.itemClass !== ITEM_CLASS_WEAPON && req.itemClass !== ANY_ITEM_CLASS)) return undefined
    const mask = req.itemSubClassMask === -1 || req.itemSubClassMask === 0 ? undefined : req.itemSubClassMask >>> 0
    if (mask === WEAPON_FISHING_POLE) return undefined
    const stats = weaponEnchantEffects(client, enchant.misc, level)
    const ownCoating =
      Number(row.AllowableClass) > 0 &&
      !!client.enchantmentEffects(enchant.misc)?.effects.some((e) => e.type === ENCHANT_TYPE_COMBAT_SPELL && e.arg)
    if (!useful(stats) && !ownCoating) return undefined
    return { kind: 'weapon', spell, effects: stats, enchantment: enchant.misc, ...(mask !== undefined && { weapons: mask }) }
  }

  if (itemClass !== ITEM_CLASS_CONSUMABLE) return undefined
  if (subclass === SUBCLASS_ELIXIR || subclass === SUBCLASS_FLASK) {
    const own = groups.get(spell) ?? []
    const battle = own.includes(GROUP_BATTLE)
    const guardian = own.includes(GROUP_GUARDIAN)
    // CoAC's own flasks (Flask of Mighty Power) aren't in a group: a flask is a flask.
    const kind: ConsumableKind | undefined =
      subclass === SUBCLASS_FLASK || (battle && guardian) ? 'flask' : battle ? 'battleElixir' : guardian ? 'guardianElixir' : undefined
    if (!kind) return undefined
    const stats = buffEffects(client, spell, level)
    return useful(stats) ? { kind, spell, effects: stats } : undefined
  }

  if (subclass === SUBCLASS_FOOD) {
    const wellFed = findInGroup(client, groups, spell, GROUP_WELL_FED) ?? ownFoodBuff(client, spell, level)
    if (!wellFed) return undefined
    const stats = buffEffects(client, wellFed, level)
    return useful(stats) ? { kind: 'food', spell: wellFed, effects: stats } : undefined
  }
  return undefined
}
