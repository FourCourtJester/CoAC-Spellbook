import { describe, expect, it } from 'vitest'
import { readCharacters } from './characters.ts'
import type { Row, TableSource } from './dumpArchive.ts'

function tables(data: Record<string, Row[]>): TableSource {
  return {
    has: (t) => t in data,
    readTable: async (t, onRow) => {
      const rows = data[t] ?? []
      rows.forEach(onRow)
      return { columns: Object.keys(rows[0] ?? {}), rows: rows.length }
    },
    loadTable: async (t) => data[t] ?? [],
    close: () => {},
  }
}

const stats = (Class: number, Level: number, Strength: number) => ({
  Class,
  Level,
  BaseHP: 1500,
  BaseMana: 0,
  Strength,
  Agility: 80,
  Stamina: 110,
  Intellect: 30,
  Spirit: 45,
})

describe('readCharacters', () => {
  it("lists CoAC's classes at the level cap, with client names, specs, colours and icons", async () => {
    const data = await readCharacters(
      tables({
        playercreateinfo: [
          { race: 2, class: 1 },
          { race: 1, class: 1 },
          { race: 1, class: 14 },
          { race: 1, class: 10 }, // Hero: no base stats, so not playable
        ],
        player_class_stats: [stats(1, 59, 110), stats(1, 60, 120), stats(14, 60, 80)],
        player_race_stats: [
          { Race: 1, Strength: 0, Agility: 0, Stamina: 0, Intellect: 0, Spirit: 0 },
          { Race: 2, Strength: 3, Agility: -3, Stamina: 1, Intellect: -3, Spirit: 2 },
        ],
        ascension_custom_class: [
          { class: 14, name: 'Demon Hunter', client_name: 'Felsworn', fallback_class: 4, power_type: 3, primary_stat: 'Agility' },
        ],
      }),
      60,
      {
        tokens: new Map([[14, 'FELSWORN']]),
        specs: new Map([['FELSWORN', [{ id: 9, name: 'Havoc', icon: 'Ability_Havoc' }]]]),
        colors: { FELSWORN: '#a330c9' },
        icons: {},
      },
    )
    // The stock Warrior isn't a CoAC class.
    expect(data?.classes.map((c) => [c.id, c.name, c.races])).toEqual([[14, 'Felsworn', [1]]])
    expect(data?.classes[0]).toMatchObject({
      token: 'FELSWORN',
      color: '#a330c9',
      icon: 'Ability_Havoc', // no class icon in the client: the first spec's
      specs: [{ id: 9, name: 'Havoc', icon: 'Ability_Havoc' }],
      fallback: 4,
      power: 3,
      primaryStat: 'Agility',
      base: { health: 1500, strength: 80 },
    })
    expect(data?.races).toEqual([
      { id: 1, name: 'Human', icon: 'Achievement_Character_Human_Male', stats: { strength: 0, agility: 0, stamina: 0, intellect: 0, spirit: 0 } },
    ])
  })

  it("uses CoAC's level-60 stats and per race adjustments when the realm has them", async () => {
    const data = await readCharacters(
      tables({
        playercreateinfo: [
          { race: 1, class: 31 },
          { race: 2, class: 31 },
        ],
        player_class_stats: [stats(31, 60, 73)],
        player_race_stats: [{ Race: 2, Strength: 3, Agility: -3, Stamina: 1, Intellect: -3, Spirit: 2 }],
        ascension_class_stats: [
          { Class: 31, Level: 59, BaseHP: 3600, BaseMana: 1800, Strength: 88, Agility: 72, Stamina: 89, Intellect: 85, Spirit: 66 },
          { Class: 31, Level: 60, BaseHP: 3697, BaseMana: 1824, Strength: 89, Agility: 73, Stamina: 90, Intellect: 86, Spirit: 67 },
          // No player_class_stats row: the server ignores it.
          { Class: 32, Level: 60, BaseHP: 1, BaseMana: 1, Strength: 1, Agility: 1, Stamina: 1, Intellect: 1, Spirit: 1 },
        ],
        ascension_race_class_stats: [
          { Race: 2, Class: 31, Level: 60, Strength: 4, Agility: 0, Stamina: -1, Intellect: 0, Spirit: 0 },
          { Race: 2, Class: 31, Level: 59, Strength: 9, Agility: 0, Stamina: 0, Intellect: 0, Spirit: 0 },
          { Race: 1, Class: 31, Level: 60, Strength: 0, Agility: 0, Stamina: 0, Intellect: 0, Spirit: 0 },
        ],
        ascension_custom_class: [{ class: 31, name: 'Primalist', fallback_class: 11, power_type: 0 }],
      }),
      60,
    )
    expect(data?.classes).toHaveLength(1)
    expect(data?.classes[0]?.base).toEqual({ health: 3697, mana: 1824, strength: 89, agility: 73, stamina: 90, intellect: 86, spirit: 67 })
    expect(data?.classes[0]?.raceStats).toEqual({ 2: { strength: 4, stamina: -1 } })
  })

  it("adds the proficiencies the server gives a class at login, such as the Primalist's Thrown", async () => {
    const data = await readCharacters(
      tables({
        playercreateinfo: [{ race: 1, class: 31 }],
        player_class_stats: [stats(31, 60, 73)],
        ascension_custom_class: [{ class: 31, name: 'Primalist', fallback_class: 11, power_type: 0 }],
        ascension_custom_class_spell: [{ class: 31, spell_id: 264, required_level: 1 }],
      }),
      60,
      undefined,
      undefined,
      [
        { classId: 31, spellId: 2567 },
        { classId: 31, spellId: 5009 },
        { classId: 32, spellId: 201 }, // another class's
      ],
    )
    expect(data?.classes[0]?.proficiency?.weapons).toEqual([2, 16, 19])
  })

  it('returns nothing for a database build without the tables', async () => {
    expect(await readCharacters(tables({}), 60)).toBeUndefined()
  })
})

describe('proficiencyFromSpells', () => {
  it('turns proficiency spells into armor and weapon subclasses', async () => {
    const { proficiencyFromSpells } = await import('./characters.ts')
    // Barbarian: axes, two-handed axes, daggers, dual wield, leather, cloth, and an unrelated spell.
    expect(proficiencyFromSpells([196, 197, 1180, 674, 9077, 9078, 6603])).toEqual({
      armor: [1, 2],
      weapons: [0, 1, 15],
      dualWield: true,
    })
    // Relics: Libram, Idol, Totem, Sigil.
    expect(proficiencyFromSpells([27762, 27764, 27763, 52665]).armor).toEqual([7, 8, 9, 10])
  })
})
