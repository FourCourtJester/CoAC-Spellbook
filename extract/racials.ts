/**
 * Each race's passive abilities that change stats, as the server teaches them (Player::LearnDefaultSkill):
 * the spells on the race's skill line in SkillLineAbility.dbc learned with the skill (AcquireMethod
 * 2), at their last rank, for the race and class. CoAC's custom classes have the stock spells; the
 * copies numbered 11xxxxx are for the stock classes.
 */
import type { RaceTrait } from '../../src/data/schema.ts'
import type { ClientData } from './clientData.ts'
import { type AuraLinks, rankEffects } from './talents.ts'

/** Each race's skill lines (SkillLine.dbc) and the race (ChrRaces.dbc). */
const RACE_SKILL_LINES: Record<number, number> = {
  754: 1, // Human
  125: 2, // Orc
  11125: 2,
  101: 3, // Dwarf
  126: 4, // Night Elf
  220: 5, // Undead
  124: 6, // Tauren
  753: 7, // Gnome
  733: 8, // Troll
  756: 10, // Blood Elf
  760: 11, // Draenei
  11760: 11,
}
const LEARNED_WITH_SKILL = 2

/** A class's bit in a class mask. */
export const classBit = (classId: number) => (1 << (classId - 1)) >>> 0

/**
 * The racial passives of `races` that change stats, for the playable `classes`. A trait only some
 * of them have keeps its class mask. Spells the player casts are left out.
 */
export function readRacials(client: ClientData, races: number[], classes: number[], links?: AuraLinks): Map<number, RaceTrait[]> {
  const out = new Map<number, RaceTrait[]>()
  const playable = classes.reduce((m, c) => (m | classBit(c)) >>> 0, 0)
  for (const row of client.skillLineAbilities()) {
    const race = RACE_SKILL_LINES[row.skillLine]
    if (race === undefined || !races.includes(race)) continue
    if (row.acquireMethod !== LEARNED_WITH_SKILL || row.supercededBy) continue
    if (row.raceMask && !(row.raceMask & (1 << (race - 1)))) continue
    const classMask = row.classMask ? (row.classMask & playable) >>> 0 : playable
    if (!classMask || !client.hasSpell(row.spell)) continue
    const effects = rankEffects(client, row.spell, links).filter((e) => e.notCounted !== 'active' && e.notCounted !== 'proc')
    if (!effects.length) continue
    const name = client.spellName(row.spell) ?? `Spell ${row.spell}`
    const icon = client.spellIcon(row.spell)
    let list = out.get(race)
    if (!list) out.set(race, (list = []))
    list.push({
      spell: row.spell,
      name,
      ...(icon && { icon }),
      text: client.spellText(row.spell),
      effects,
      ...(classMask !== playable && { classMask }),
    })
  }
  for (const list of out.values()) list.sort((a, b) => a.name.localeCompare(b.name))
  return out
}

/** Every spell on `races`' racial skill lines that the race learns with the skill, all ranks and classes. */
export function racialSpells(client: ClientData, races: number[]): number[] {
  const out = new Set<number>()
  for (const row of client.skillLineAbilities()) {
    const race = RACE_SKILL_LINES[row.skillLine]
    if (race === undefined || !races.includes(race) || row.acquireMethod !== LEARNED_WITH_SKILL) continue
    if (row.raceMask && !(row.raceMask & (1 << (race - 1)))) continue
    if (client.hasSpell(row.spell)) out.add(row.spell)
  }
  return [...out].sort((a, b) => a - b)
}
