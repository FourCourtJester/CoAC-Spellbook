import { describe, expect, it } from 'vitest'
import type { ExportedSpell } from '../../src/data/spellSchema.ts'
import { scriptSpells, stripComments, wholeNumbers } from './scriptSpells.ts'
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
