import { describe, expect, it } from 'vitest'
import { isGear, toItem } from './items.ts'

// Crown of Prophecy as it appears in coa-world-20260912 (CoAC re-itemized it with hit and spell power).
const crown = {
  entry: 10012, name: 'Crown of Prophecy', class: 4, subclass: 1, Quality: 4, InventoryType: 1,
  ItemLevel: 65, RequiredLevel: 60, AllowableClass: -1520, AllowableRace: -1, bonding: 1, maxcount: 0,
  stat_type1: 5, stat_value1: 18, stat_type2: 6, stat_value2: 19, stat_type3: 7, stat_value3: 15,
  stat_type4: 31, stat_value4: 9, stat_type5: 45, stat_value5: 23, stat_type6: 0, stat_value6: 0,
  armor: 279, fire_res: 11, holy_res: 0, nature_res: 0, frost_res: 0, shadow_res: 0, arcane_res: 0,
  dmg_min1: 0, dmg_max1: 0, dmg_min2: 0, dmg_max2: 0, delay: 0, itemset: 0, spellid_1: 0,
  RandomProperty: 0, RandomSuffix: 0, ScalingStatDistribution: 0, description: '',
}

describe('toItem', () => {
  it('maps Crown of Prophecy', () => {
    expect(toItem(crown)).toEqual({
      id: 10012, name: 'Crown of Prophecy', quality: 4, itemLevel: 65, requiredLevel: 60,
      inventoryType: 1, class: 4, subclass: 1, allowableClass: -1520, allowableRace: -1,
      bonding: 1, maxCount: 0,
      stats: { intellect: 18, spirit: 19, stamina: 15, hitRating: 9, spellPower: 23 },
      armor: 279, resistances: { fire: 11 },
    })
  })

  it('maps weapon damage, sockets and spells', () => {
    const item = toItem({
      ...crown, InventoryType: 17, dmg_min1: 100, dmg_max1: 200, dmg_type1: 0, delay: 3600,
      socketColor_1: 2, socketColor_2: 8, socketBonus: 3312, spellid_1: 7597, spelltrigger_1: 1,
      RandomSuffix: 5,
    })
    expect(item.damage).toEqual([{ min: 100, max: 200, school: 0 }])
    expect(item.delay).toBe(3600)
    expect(item.sockets).toEqual([2, 8])
    expect(item.socketBonus).toBe(3312)
    expect(item.spells).toEqual([{ id: 7597, trigger: 1 }])
    expect(item.randomEnchant).toEqual({ kind: 'suffix', group: 5 })
  })

  it('gives chance-on-hit spells their proc rate', () => {
    const spell = { procFlags: 20, procChance: 100, procCharges: 0, recoveryTime: 0, categoryRecoveryTime: 0 }
    const row = { ...crown, InventoryType: 21, delay: 2600, spellid_1: 18797, spelltrigger_1: 2, spellid_2: 7597, spelltrigger_2: 1 }
    // No PPM: a chance of 100 or more becomes the weapon chance.
    expect(toItem(row, undefined, () => spell).spells).toEqual([
      { id: 18797, trigger: 2, proc: { weapon: true } },
      { id: 7597, trigger: 1 },
    ])
    // The item's PPM and cooldown win.
    const ppm = toItem({ ...row, spellppmRate_1: 1, spellcooldown_1: 45000, spellcategorycooldown_1: -1 }, undefined, () => spell)
    expect(ppm.spells?.[0]).toEqual({ id: 18797, trigger: 2, proc: { ppm: 1, cooldown: 45000 }, cooldown: 45000 })
    // Without a client the spells come as before.
    expect(toItem(row).spells?.[0]).toEqual({ id: 18797, trigger: 2 })
  })

  it("carries each spell's cooldown, category and charges, leaving out their defaults", () => {
    const row = {
      ...crown,
      ...{ spellid_1: 23723, spelltrigger_1: 0, spellcooldown_1: -1, spellcategory_1: 1141, spellcategorycooldown_1: 120000, spellcharges_1: 0 },
      ...{ spellid_2: 7597, spelltrigger_2: 1, spellcooldown_2: -1, spellcategory_2: 0, spellcategorycooldown_2: -1, spellcharges_2: 0 },
      ...{ spellid_3: 17528, spelltrigger_3: 0, spellcooldown_3: 0, spellcategory_3: 4, spellcategorycooldown_3: -1, spellcharges_3: -3 },
    }
    expect(toItem(row).spells).toEqual([
      { id: 23723, trigger: 0, category: 1141, categoryCooldown: 120000 },
      { id: 7597, trigger: 1 },
      { id: 17528, trigger: 0, cooldown: 0, category: 4, charges: -3 },
    ])
  })

  it('skips and reports stat types the server does not define', () => {
    const unknown: [number, number][] = []
    const item = toItem({ ...crown, stat_type1: 2 }, (id, type) => unknown.push([id, type]))
    expect(item.stats.intellect).toBeUndefined()
    expect(item.stats.spirit).toBe(19)
    expect(unknown).toEqual([[10012, 2]])
  })
})

describe('toItem descriptions', () => {
  it('separates the CoAC category tag', () => {
    const item = toItem({ ...crown, description: '@|cFFCC0000Sanguine|r@Drips menacingly.' })
    expect(item.tag).toEqual({ text: 'Sanguine', color: '#cc0000' })
    expect(item.description).toBe('Drips menacingly.')
  })
})

describe('isGear', () => {
  it('excludes non-equippable items, bags and quivers', () => {
    expect(isGear({ InventoryType: 1 })).toBe(true)
    expect(isGear({ InventoryType: 0 })).toBe(false)
    expect(isGear({ InventoryType: 18 })).toBe(false)
    expect(isGear({ InventoryType: 27 })).toBe(false)
  })
})
