/**
 * The spells the server gives pets from their family (CreatureFamily.dbc's two skill lines), as
 * it does: Pet::LearnPetPassives takes the passives (DBCStores.cpp, sPetFamilySpellsStore) and
 * Pet::learnLevelupSpells the spells up to the pet's level (SpellMgr::LoadPetLevelupSpellMap).
 */

/** SkillLineAbility.dbc's AcquireMethod for spells learned with the skill line. */
export const LEARNED_ON_SKILL_LEARN = 2
/** SPELL_ATTR0_PASSIVE. */
const ATTR0_PASSIVE = 0x40

export interface PetSpellInfo {
  spellLevel?: number
  attributes?: number
}

/**
 * Each family's passives (spell level 0, passive) and its level-up spells (spell level 1 to
 * `level`), from the family skill lines' SkillLineAbility rows learned with the skill. Of a
 * spell's ranks (SkillLineAbility's supercededBy), only the highest the pet has at `level`.
 */
export function petFamilySpells(
  familySkillLines: Iterable<number>,
  abilities: { skillLine: number; spell: number; supercededBy: number; acquireMethod: number }[],
  lookup: (id: number) => PetSpellInfo | undefined,
  level: number,
): number[] {
  const lines = new Set([...familySkillLines].filter((l) => l > 0))
  const learned = new Map<number, number>()
  for (const row of abilities) {
    if (!lines.has(row.skillLine) || row.acquireMethod !== LEARNED_ON_SKILL_LEARN) continue
    const spell = lookup(row.spell)
    if (!spell) continue
    const spellLevel = spell.spellLevel ?? 0
    const passive = ((spell.attributes ?? 0) & ATTR0_PASSIVE) !== 0
    if (spellLevel === 0 ? passive : spellLevel <= level) learned.set(row.spell, row.supercededBy)
  }
  return [...learned].filter(([, next]) => !learned.has(next)).map(([id]) => id).sort((a, b) => a - b)
}
