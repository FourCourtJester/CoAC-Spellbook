import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { describe, expect, it } from 'vitest'
import type { ExportedSpell } from '../schema/spellSchema.ts'
import { readScriptSources, scriptSpells, spellNumbers, stripComments, wholeNumbers } from './scriptSpells.ts'
import { buildSpellExport } from './spellExport.ts'

// Cut down from src/server/coa/AscensionPrimalistTalents.cpp and AscensionPrimalistSeismicResources.cpp.
const TALENTS = `
enum PrimalistTalentSpells
{
    SPELL_GEODE_BARRAGE_RAGE = 802885, // the Rage on the first hit
    SPELL_MASK = 0x1234567,
    TIMER = 15000u,
};
/* An old one: 999001 */
float const ratio = 1.123456f;
char const* url = "http://example.com/802886"; // 777777
`
const SEISMIC = `
uint32 constexpr CrashRage = 681355; // 802885 again, in a comment
uint64 constexpr Big = 681356ULL;
`

describe("the server scripts' spells", () => {
  it('reads whole numbers of 5 to 7 digits outside comments', () => {
    expect(stripComments(TALENTS)).not.toMatch(/999001|777777|the Rage/)
    expect(stripComments(TALENTS)).toContain('"http://example.com/802886"')
    expect(wholeNumbers(stripComments(TALENTS))).toEqual([802885, 15000, 802886])
    expect(wholeNumbers('a12345 123456789 012345 1234 x_681354')).toEqual([])
  })

  it("reads CoAC's own files in the core's combat code beside its scripts", () => {
    const server = mkdtempSync(join(tmpdir(), 'server-'))
    for (const path of [
      'coa/AscensionBloodmage.cpp',
      'coa/AscensionSpellProgressionData.h', // a class table, read elsewhere
      'game/Spells/AscensionPooledVitality.h',
      'game/Spells/Auras/AscensionMergedAuraIcons.cpp',
      'game/Spells/Spell.cpp', // the core's
      'game/Entities/Item/AscensionBazaarTokenCap.h', // not combat
    ]) {
      const file = join(server, 'src/server', path)
      mkdirSync(dirname(file), { recursive: true })
      writeFileSync(file, 'VisceralPower = 807687,')
    }
    expect(readScriptSources(server).map((s) => s.file)).toEqual([
      'AscensionBloodmage.cpp',
      '../game/Spells/AscensionPooledVitality.h',
      '../game/Spells/Auras/AscensionMergedAuraIcons.cpp',
    ])
    expect(readScriptSources(join(server, 'none'))).toEqual([])
  })

  it('skips the numbers named or passed as NPCs, items, sounds and visuals', () => {
    const code = [
      'NPC_WAR_FALCON = 50393,',
      'constexpr uint32 ITEM_CHARTER = 802885;',
      'corpse->SendPlaySpellVisual(10290);',
      'map->SummonCreature(50171, pos);',
      'SPELL_PET_STING = 56626,',
      'player->CastSpell(player, 567572, true);',
    ].join('\n')
    expect(spellNumbers(code)).toEqual([56626, 567572])
  })

  it('notes the files that name a spell only as a pet\'s', () => {
    const rows = scriptSpells(
      [
        { file: 'AscensionPrimalistTalents.cpp', text: 'SPELL_PET_ACID_SPIT = 55749,\nSPELL_PET_STING = 56626,' },
        { file: 'AscensionPrimalistWeapons.cpp', text: 'SPELL_PET_STING = 56626,\nplayer->CastSpell(pet, 56626, true);' },
      ],
      () => true,
    )
    expect(rows).toEqual([
      { spellId: 55749, files: ['AscensionPrimalistTalents.cpp'], pet: ['AscensionPrimalistTalents.cpp'] },
      { spellId: 56626, files: ['AscensionPrimalistTalents.cpp', 'AscensionPrimalistWeapons.cpp'], pet: ['AscensionPrimalistTalents.cpp'] },
    ])
  })

  it('keeps the numbers that are spells, with their files, and starts spells.json from them', () => {
    const spells = new Set([802885, 681355, 681356, 999001])
    const rows = scriptSpells(
      [
        { file: 'AscensionPrimalistTalents.cpp', text: TALENTS },
        { file: 'AscensionPrimalistSeismicResources.cpp', text: SEISMIC },
      ],
      (id) => spells.has(id),
    )
    expect(rows).toEqual([
      { spellId: 681355, files: ['AscensionPrimalistSeismicResources.cpp'] },
      { spellId: 681356, files: ['AscensionPrimalistSeismicResources.cpp'] },
      { spellId: 802885, files: ['AscensionPrimalistTalents.cpp'] },
    ])
    const file = buildSpellExport(
      rows.map((r) => r.spellId),
      (id) => (id === 681356 ? undefined : ({ id } as ExportedSpell)),
      {},
      'v',
      {},
      rows,
    )
    expect(file.spells[802885]).toBeDefined()
    // A row only for a spell in the export.
    expect(file.server.scriptSpells?.map((r) => r.spellId)).toEqual([681355, 802885])
  })
})
