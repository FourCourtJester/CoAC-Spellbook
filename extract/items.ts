import { splitDescription } from '../../src/data/gameText.ts'
import { RESISTANCES, STAT_KEYS, type Item, type StatKey } from '../../src/data/schema.ts'
import type { SpellProcInfo } from './clientData.ts'
import type { Row } from './dumpArchive.ts'
import { ITEM_SPELLTRIGGER_CHANCE_ON_HIT, itemHitProc } from './procs.ts'

/** Inventory types we never include: not equipped, bags, quivers. */
const EXCLUDED_INVENTORY_TYPES = new Set([0, 18, 27])

function num(v: unknown): number {
  return typeof v === 'number' ? v : Number(v ?? 0)
}

export function isGear(row: Row): boolean {
  return !EXCLUDED_INVENTORY_TYPES.has(num(row.InventoryType))
}

/**
 * Converts an item_template row to the output shape, without sources or phase. Stat types the
 * server doesn't define (it ignores them) are skipped and passed to `onUnknownStat`. With
 * `spellProc` (Spell.dbc), chance-on-hit spells carry their proc rate.
 */
export function toItem(
  row: Row,
  onUnknownStat: (itemId: number, statType: number) => void = () => {},
  spellProc?: (spell: number) => SpellProcInfo | undefined,
): Omit<Item, 'sources' | 'phase'> {
  const stats: Partial<Record<StatKey, number>> = {}
  for (let i = 1; i <= 10; i++) {
    const type = num(row[`stat_type${i}`])
    const value = num(row[`stat_value${i}`])
    if (value === 0) continue
    const key = STAT_KEYS[type as keyof typeof STAT_KEYS] as StatKey | undefined
    if (!key) {
      onUnknownStat(num(row.entry), type)
      continue
    }
    stats[key] = (stats[key] ?? 0) + value
  }

  const item: Omit<Item, 'sources' | 'phase'> = {
    id: num(row.entry),
    name: String(row.name ?? ''),
    quality: num(row.Quality),
    itemLevel: num(row.ItemLevel),
    requiredLevel: num(row.RequiredLevel),
    inventoryType: num(row.InventoryType),
    class: num(row.class),
    subclass: num(row.subclass),
    allowableClass: num(row.AllowableClass),
    allowableRace: num(row.AllowableRace),
    bonding: num(row.bonding),
    maxCount: num(row.maxcount),
    stats,
  }

  const armor = num(row.armor)
  if (armor) item.armor = armor
  const block = num(row.block)
  if (block) item.block = block

  const resistances: Item['resistances'] = {}
  for (const r of RESISTANCES) {
    const v = num(row[`${r}_res`])
    if (v) resistances[r] = v
  }
  if (Object.keys(resistances).length) item.resistances = resistances

  const damage: NonNullable<Item['damage']> = []
  for (let i = 1; i <= 2; i++) {
    const min = num(row[`dmg_min${i}`])
    const max = num(row[`dmg_max${i}`])
    if (min || max) damage.push({ min, max, school: num(row[`dmg_type${i}`]) })
  }
  if (damage.length) {
    item.damage = damage
    item.delay = num(row.delay)
  }

  const sockets: number[] = []
  for (let i = 1; i <= 3; i++) {
    const color = num(row[`socketColor_${i}`])
    if (color) sockets.push(color)
  }
  if (sockets.length) {
    item.sockets = sockets
    const bonus = num(row.socketBonus)
    if (bonus) item.socketBonus = bonus
  }

  const faction = num(row.RequiredReputationFaction)
  if (faction) item.reputation = { faction, rank: num(row.RequiredReputationRank) }

  const itemSet = num(row.itemset)
  if (itemSet) item.itemSet = itemSet

  const spells: NonNullable<Item['spells']> = []
  for (let i = 1; i <= 5; i++) {
    const id = num(row[`spellid_${i}`])
    if (id <= 0) continue
    const trigger = num(row[`spelltrigger_${i}`])
    const cooldown = num(row[`spellcooldown_${i}`] ?? -1)
    const category = num(row[`spellcategory_${i}`] ?? 0)
    const categoryCooldown = num(row[`spellcategorycooldown_${i}`] ?? -1)
    const charges = num(row[`spellcharges_${i}`] ?? 0)
    const proc =
      trigger === ITEM_SPELLTRIGGER_CHANCE_ON_HIT && spellProc
        ? itemHitProc({ ppmRate: num(row[`spellppmRate_${i}`]), cooldown, categoryCooldown }, spellProc(id))
        : undefined
    spells.push({
      id,
      trigger,
      ...(proc && { proc }),
      ...(cooldown !== -1 && { cooldown }),
      ...(category !== 0 && { category }),
      ...(categoryCooldown !== -1 && { categoryCooldown }),
      ...(charges !== 0 && { charges }),
    })
  }
  if (spells.length) item.spells = spells

  if (num(row.RandomProperty)) item.randomEnchant = { kind: 'property', group: num(row.RandomProperty) }
  else if (num(row.RandomSuffix)) item.randomEnchant = { kind: 'suffix', group: num(row.RandomSuffix) }
  const scaling = num(row.ScalingStatDistribution)
  if (scaling) item.scalingStatDistribution = scaling
  const { tag, text } = splitDescription(String(row.description ?? ''))
  if (tag) item.tag = tag
  if (text) item.description = text

  return item
}
