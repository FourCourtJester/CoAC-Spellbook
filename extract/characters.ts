import type { CharacterData, ClassInfo, PrimaryStats, RaceInfo } from '../../src/data/schema.ts'
import type { ClassClientInfo } from './classClient.ts'
import type { TableSource } from './dumpArchive.ts'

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

/** Race icons: the stock client's character portraits used by achievements. */
const RACE_ICONS: Record<number, string> = {
  1: 'Achievement_Character_Human_Male',
  2: 'Achievement_Character_Orc_Male',
  3: 'Achievement_Character_Dwarf_Male',
  4: 'Achievement_Character_Nightelf_Male',
  5: 'Achievement_Character_Undead_Male',
  6: 'Achievement_Character_Tauren_Male',
  7: 'Achievement_Character_Gnome_Male',
  8: 'Achievement_Character_Troll_Male',
  10: 'Achievement_Character_Bloodelf_Male',
  11: 'Achievement_Character_Draenei_Male',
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
 * Playable classes and races at `level`. CoA has only its own classes (ascension_custom_class), not
 * the stock ones. A class is playable when some race can be it (playercreateinfo) and it has base
 * stats at that level (player_class_stats). Classes use the name the game client shows
 * (client_name), which can differ from the server's, and the client's specs, colour and icon.
 */
export async function readCharacters(
  archive: TableSource,
  level: number,
  client?: ClassClientInfo,
): Promise<CharacterData | undefined> {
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
    const info = custom.get(id)
    if (!stats || !info) continue
    const token = client?.tokens.get(id)
    const specs = token ? client?.specs.get(token) : undefined
    const color = token ? client?.colors[token] : undefined
    const icon = (token && client?.icons[token]) || specs?.[0]?.icon
    classes.push({
      id,
      name: info.name,
      ...(token && { token }),
      ...(color && { color }),
      ...(icon && { icon }),
      ...(specs?.length && { specs }),
      power: info.power,
      fallback: info.fallback,
      ...(info.primaryStat && { primaryStat: info.primaryStat }),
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
      ...(RACE_ICONS[id] && { icon: RACE_ICONS[id] }),
      stats: raceStats.get(id) ?? { strength: 0, agility: 0, stamina: 0, intellect: 0, spirit: 0 },
    }))
  return { level, classes, races }
}
