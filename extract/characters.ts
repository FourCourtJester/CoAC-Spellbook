import type { CharacterData, ClassInfo, PrimaryStats, Proficiency, RaceInfo } from '../../src/data/schema.ts'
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

/**
 * The stock proficiency spells, and the armor (item class 4) or weapon (item class 2) subclass each
 * one allows. Cloaks are cloth, which every class has. Relics (librams, idols, totems, sigils) need
 * theirs too, which no custom class is given: the server lets only paladins, druids, shamans and
 * death knights equip one.
 */
export const ARMOR_SPELLS: Record<number, number> = {
  9078: 1, // cloth
  9077: 2, // leather
  8737: 3, // mail
  750: 4, // plate
  9116: 6, // shields
  27762: 7, // librams
  27764: 8, // idols
  27763: 9, // totems
  52665: 10, // sigils
}
export const WEAPON_SPELLS: Record<number, number> = {
  196: 0, // axes
  197: 1, // two-handed axes
  264: 2, // bows
  266: 3, // guns
  198: 4, // maces
  199: 5, // two-handed maces
  200: 6, // polearms
  201: 7, // swords
  202: 8, // two-handed swords
  227: 10, // staves
  15590: 13, // fist weapons
  1180: 15, // daggers
  2567: 16, // thrown
  5011: 18, // crossbows
  5009: 19, // wands
}
const DUAL_WIELD = 674
/** The spell effects that let a character parry and block (SPELL_EFFECT_PARRY, SPELL_EFFECT_BLOCK). */
const EFFECT_PARRY = 22
const EFFECT_BLOCK = 23

/**
 * Turns a class's spells into what it can wear and wield, and, given each spell's effect types,
 * whether it can parry and block.
 */
export function proficiencyFromSpells(spells: Iterable<number>, effectTypes?: (spell: number) => number[]): Proficiency {
  const armor = new Set<number>()
  const weapons = new Set<number>()
  let dualWield = false
  let canParry = false
  let canBlock = false
  for (const spell of spells) {
    if (ARMOR_SPELLS[spell] !== undefined) armor.add(ARMOR_SPELLS[spell])
    if (WEAPON_SPELLS[spell] !== undefined) weapons.add(WEAPON_SPELLS[spell])
    if (spell === DUAL_WIELD) dualWield = true
    const effects = effectTypes?.(spell) ?? []
    if (effects.includes(EFFECT_PARRY)) canParry = true
    if (effects.includes(EFFECT_BLOCK)) canBlock = true
  }
  const sorted = (s: Set<number>) => [...s].sort((a, b) => a - b)
  return {
    armor: sorted(armor),
    weapons: sorted(weapons),
    dualWield,
    ...(effectTypes && { canParry, canBlock }),
  }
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
 * Playable classes and races at `level`. CoAC has only its own classes (ascension_custom_class), not
 * the stock ones. A class is playable when some race can be it (playercreateinfo) and it has base
 * stats at that level (player_class_stats, or CoAC's level-60 ascension_class_stats). Classes use the name the game client shows
 * (client_name), which can differ from the server's, and the client's specs, colour and icon.
 */
export async function readCharacters(
  archive: TableSource,
  level: number,
  client?: ClassClientInfo,
  /** Each spell's effect types (Spell.dbc), to tell which classes can parry and block. */
  effectTypes?: (spell: number) => number[],
  /** The proficiency spells the server gives each custom class at login (AscensionLiveBaselineData.h). */
  baseline?: { classId: number; spellId: number }[],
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
  // CoAC's level-60 stats (CoA.ClassLevelSixtyStats.Enable, on for the live realm): a class's
  // ascension_class_stats row replaces its player_class_stats row, and ascension_race_class_stats
  // adds a per race adjustment (ObjectMgr::LoadPlayerInfo, LoadAscensionRaceClassStats).
  if (archive.has('ascension_class_stats')) {
    await archive.readTable('ascension_class_stats', (r) => {
      if (num(r.Level) !== level || !base.has(num(r.Class))) return
      base.set(num(r.Class), { health: num(r.BaseHP), mana: num(r.BaseMana), ...primary(r) })
    })
  }
  const raceAdjust = new Map<number, Record<number, Partial<PrimaryStats>>>()
  if (archive.has('ascension_race_class_stats')) {
    await archive.readTable('ascension_race_class_stats', (r) => {
      if (num(r.Level) !== level) return
      const nonZero = Object.fromEntries(Object.entries(primary(r)).filter(([, v]) => v !== 0))
      if (!Object.keys(nonZero).length) return
      let byRace = raceAdjust.get(num(r.Class))
      if (!byRace) raceAdjust.set(num(r.Class), (byRace = {}))
      byRace[num(r.Race)] = nonZero
    })
  }
  // Proficiency spells: those every character of the class starts with (by class mask), those
  // the class learns by the level cap, and those the server gives the class at login.
  const spellsByClass = new Map<number, Set<number>>()
  const addSpell = (cls: number, spell: number) => {
    let set = spellsByClass.get(cls)
    if (!set) spellsByClass.set(cls, (set = new Set()))
    set.add(spell)
  }
  if (archive.has('playercreateinfo_spell_custom')) {
    await archive.readTable('playercreateinfo_spell_custom', (r) => {
      const mask = num(r.classmask) >>> 0
      for (const cls of custom.keys()) if (mask === 0 || mask & (1 << (cls - 1))) addSpell(cls, num(r.Spell))
    })
  }
  if (archive.has('ascension_custom_class_spell')) {
    await archive.readTable('ascension_custom_class_spell', (r) => {
      if (num(r.required_level) <= level) addSpell(num(r.class), num(r.spell_id))
    })
  }
  for (const { classId, spellId } of baseline ?? []) if (custom.has(classId)) addSpell(classId, spellId)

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
      ...(spellsByClass.has(id) && { proficiency: proficiencyFromSpells(spellsByClass.get(id)!, effectTypes) }),
      base: stats,
      ...(raceAdjust.has(id) && { raceStats: raceAdjust.get(id) }),
      ...(client?.ratings && { ratings: client.ratings(id, level) }),
      ...(client?.crit && { crit: client.crit(id, level) }),
      ...(client?.regen?.(id, level) !== undefined && { regen: client.regen!(id, level) }),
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
