import type { EnchantmentData, Item, ItemDataFile, ItemSetData, RandomEnchantOption, StatKey } from '../../src/data/schema.ts'
import { suffixSlotIndex } from '../../src/data/randomEnchant.ts'
import type { ClientData } from './clientData.ts'

type Tables = Pick<ItemDataFile, 'spells' | 'enchantments' | 'randomEnchants' | 'randomSuffixes' | 'itemSets'>

/** The parts of ClientData that enrichment uses, so tests can supply a fake. */
export type ClientLookup = Pick<
  ClientData,
  'spellStat' | 'spellText' | 'enchantment' | 'randomPropertyInfo' | 'randomSuffixInfo' | 'suffixFactor' | 'itemSetInfo'
>

/**
 * Adds what the client data knows to the extracted items, and builds the lookup tables the app
 * reads (spell text, enchantments, random enchant rolls, item sets) for exactly the IDs the items
 * refer to.
 *
 * Mutates `items`: equip spells that are really CoAC stats ("PvE Power (+38)") move into stats.
 * `randomGroups` is item_enchantment_template: group -> rolls with their chance.
 */
export function enrichItems(
  items: Item[],
  client: ClientLookup,
  randomGroups: Map<number, { ench: number; chance: number }[]>,
): Tables {
  const spellIds = new Set<number>()
  const enchantIds = new Set<number>()
  const setIds = new Set<number>()
  const groupIds = new Set<number>()
  const suffixGroupIds = new Set<number>()

  for (const item of items) {
    if (item.spells) {
      const kept: NonNullable<Item['spells']> = []
      for (const spell of item.spells) {
        const stat = client.spellStat(spell.id)
        if (stat) {
          item.stats[stat.stat] = (item.stats[stat.stat] ?? 0) + stat.value
        } else {
          kept.push(spell)
          spellIds.add(spell.id)
        }
      }
      if (kept.length) item.spells = kept
      else delete item.spells
    }
    if (item.socketBonus) enchantIds.add(item.socketBonus)
    if (item.itemSet) setIds.add(item.itemSet)
    if (item.randomEnchant?.kind === 'property') groupIds.add(item.randomEnchant.group)
    if (item.randomEnchant?.kind === 'suffix') {
      const factor = client.suffixFactor(item.itemLevel, item.quality, suffixSlotIndex(item.inventoryType))
      if (factor) item.randomEnchant.factor = factor
      suffixGroupIds.add(item.randomEnchant.group)
    }
  }

  const randomSuffixes: Record<number, RandomEnchantOption[]> = {}
  for (const group of suffixGroupIds) {
    const options: RandomEnchantOption[] = []
    for (const { ench, chance } of randomGroups.get(group) ?? []) {
      const info = client.randomSuffixInfo(ench)
      if (!info) continue
      info.enchantments.forEach((e) => enchantIds.add(e))
      options.push({ id: ench, suffix: info.suffix, chance, enchantments: info.enchantments, allocation: info.allocation })
    }
    if (options.length) randomSuffixes[group] = options.sort((a, b) => b.chance - a.chance || a.suffix.localeCompare(b.suffix))
  }

  const randomEnchants: Record<number, RandomEnchantOption[]> = {}
  for (const group of groupIds) {
    const options: RandomEnchantOption[] = []
    for (const { ench, chance } of randomGroups.get(group) ?? []) {
      const info = client.randomPropertyInfo(ench)
      if (!info) continue
      info.enchantments.forEach((e) => enchantIds.add(e))
      options.push({ id: ench, suffix: info.suffix, chance, enchantments: info.enchantments })
    }
    if (options.length) randomEnchants[group] = options.sort((a, b) => b.chance - a.chance || a.suffix.localeCompare(b.suffix))
  }

  const enchantments: Record<number, EnchantmentData> = {}
  for (const id of enchantIds) {
    const info = client.enchantment(id)
    if (!info) continue
    const data: EnchantmentData = { text: info.text }
    if (Object.keys(info.stats).length) data.stats = info.stats as Partial<Record<StatKey, number>>
    if (Object.keys(info.resistances).length) data.resistances = info.resistances
    if (info.spells.length) {
      data.spells = info.spells
      info.spells.forEach((s) => spellIds.add(s))
    }
    enchantments[id] = data
  }

  const itemSets: Record<number, ItemSetData> = {}
  for (const id of setIds) {
    const info = client.itemSetInfo(id)
    if (!info) continue
    itemSets[id] = info
    info.bonuses.forEach((b) => spellIds.add(b.spell))
  }

  const spells: Record<number, string> = {}
  for (const id of spellIds) {
    const text = client.spellText(id)
    if (text) spells[id] = text
  }

  return { spells, enchantments, randomEnchants, randomSuffixes, itemSets }
}
