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
  it('lists playable classes at the level cap, with client names for custom classes', async () => {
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
    )
    expect(data?.classes.map((c) => [c.id, c.name, c.races])).toEqual([
      [1, 'Warrior', [1, 2]],
      [14, 'Felsworn', [1]],
    ])
    expect(data?.classes[0]?.base).toMatchObject({ health: 1500, strength: 120 })
    expect(data?.classes[1]).toMatchObject({ fallback: 4, power: 3, primaryStat: 'Agility' })
    expect(data?.races).toEqual([
      { id: 1, name: 'Human', stats: { strength: 0, agility: 0, stamina: 0, intellect: 0, spirit: 0 } },
      { id: 2, name: 'Orc', stats: { strength: 3, agility: -3, stamina: 1, intellect: -3, spirit: 2 } },
    ])
  })

  it('returns nothing for a database build without the tables', async () => {
    expect(await readCharacters(tables({}), 60)).toBeUndefined()
  })
})
