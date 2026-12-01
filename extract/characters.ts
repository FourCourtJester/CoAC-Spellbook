import type { CharacterData, ClassInfo, PrimaryStats, RaceInfo } from '../../src/data/schema.ts'
import type { TableSource } from './dumpArchive.ts'

/** Standard class names and power types; CoA's custom classes come from ascension_custom_class. */
const STANDARD_CLASSES: Record<number, { name: string; power: number }> = {
  1: { name: 'Warrior', power: 1 },
  2: { name: 'Paladin', power: 0 },
  3: { name: 'Hunter', power: 0 },
  4: { name: 'Rogue', power: 3 },
  5: { name: 'Priest', power: 0 },
  6: { name: 'Death Knight', power: 6 },
  7: { name: 'Shaman', power: 0 },
  8: { name: 'Mage', power: 0 },
  9: { name: 'Warlock', power: 0 },
  11: { name: 'Druid', power: 0 },
}

const RACE_NAMES: Record<number, string> = {
  1: 'Human',
  2: 'Orc',
  3: 'Dwarf',
  4: 'Night Elf',
  5: 'Undead',
  6: 'Tauren',
  7: 'Gnome',
  8: 'Troll',
  9: 'Goblin',
  10: 'Blood Elf',
  11: 'Draenei',
}

const num = (v: unknown) => Number(v ?? 0)

function primary(r: Record<string, unknown>): PrimaryStats {
  return {
    strength: num(r.Strength),
    agility: num(r.Agility),
    stamina: num(r.Stamina),
    intellect: num(r.Intellect),
    spirit: num(r.Spirit),
  }
}

/**
 * Playable classes and races at `level`: a class is playable when some race can be it
 * (playercreateinfo) and it has base stats at that level (player_class_stats). Custom classes use
 * the name the game client shows (client_name), which can differ from the server's.
 */
export async function readCharacters(archive: TableSource, level: number): Promise<CharacterData | undefined> {
  if (!archive.has('player_class_stats') || !archive.has('playercreateinfo')) return undefined
  const custom = new Map<number, { name: string; power: number; fallback: number; primaryStat: string }>()
  if (archive.has('ascension_custom_class')) {
    await archive.readTable('ascension_custom_class', (r) => {
      custom.set(num(r.class), {
        name: String(r.client_name || r.name),
        power: num(r.power_type),
        fallback: num(r.fallback_class),
        primaryStat: String(r.primary_stat ?? ''),
      })
    })
  }
  const racesByClass = new Map<number, Set<number>>()
  await archive.readTable('playercreateinfo', (r) => {
    let set = racesByClass.get(num(r.class))
    if (!set) racesByClass.set(num(r.class), (set = new Set()))
    set.add(num(r.race))
  })
  const base = new Map<number, ClassInfo['base']>()
  await archive.readTable('player_class_stats', (r) => {
    if (num(r.Level) !== level) return
    base.set(num(r.Class), { health: num(r.BaseHP), mana: num(r.BaseMana), ...primary(r) })
  })
  const raceStats = new Map<number, PrimaryStats>()
  if (archive.has('player_race_stats')) {
    await archive.readTable('player_race_stats', (r) => raceStats.set(num(r.Race), primary(r)))
  }

  const classes: ClassInfo[] = []
  for (const [id, races] of [...racesByClass].sort((a, b) => a[0] - b[0])) {
    const stats = base.get(id)
    const info = custom.get(id) ?? STANDARD_CLASSES[id]
    if (!stats || !info) continue
    const extra = custom.get(id)
    classes.push({
      id,
      name: info.name,
      power: info.power,
      ...(extra && { fallback: extra.fallback, ...(extra.primaryStat && { primaryStat: extra.primaryStat }) }),
      races: [...races].sort((a, b) => a - b),
      base: stats,
    })
  }
  const used = new Set(classes.flatMap((c) => c.races))
  const races: RaceInfo[] = [...used]
    .sort((a, b) => a - b)
    .map((id) => ({
      id,
      name: RACE_NAMES[id] ?? `Race ${id}`,
      stats: raceStats.get(id) ?? { strength: 0, agility: 0, stamina: 0, intellect: 0, spirit: 0 },
    }))
  return { level, classes, races }
}
