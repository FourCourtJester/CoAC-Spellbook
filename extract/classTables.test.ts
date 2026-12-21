import { describe, expect, it } from 'vitest'
import type { ExportedSpell } from '../../src/data/spellSchema.ts'
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { CLASS_DATA, classTableSpells, readCppArray, readTalentProficiencies, readTalentReplacements } from './classTables.ts'
import { buildSpellExport } from './spellExport.ts'

// Cut down from src/server/coa/AscensionCustomResourceData.h and its neighbours.
const HEADER = `
namespace AscensionCompatData
{
enum class ResourceGainEvent : std::uint8_t { Cast, FirstSuccessfulHostileTarget };

struct ResourceDisplay
{
    std::uint8_t ClassId;
    std::uint32_t SpellId;
    std::uint16_t DisplayMaximum;
    char const* Name;
};

inline constexpr std::array<ResourceDisplay, 2> ResourceDisplays =
{{
    {31, 680441, 15, "Earthshaping"},
    {19, 804903, 0, "Templar combo: Judgment, \\"quoted\\""},
}};

struct ResourceGainRule
{
    std::uint8_t ClassId;
    std::uint32_t FirstSpellId;
    std::uint32_t LastSpellId;
    std::uint32_t ResourceSpellId;
    std::int16_t Amount;
    ResourceMutation Mutation;
    ResourceGainEvent Event = ResourceGainEvent::Cast;
    std::uint32_t RequiredAuraSpellId = 0; // an aura the caster needs
    std::uint8_t ChancePercent = 100;
};

inline constexpr std::array<ResourceGainRule, 2> ResourceGainRules =
{{
    {31, 500402, 500404, 680441, 1, ResourceMutation::AuraStacks},
    // A comment between rows.
    {14, 524706, 524706, 800058, -1, ResourceMutation::TriggerSpell,
        ResourceGainEvent::FirstSuccessfulHostileTarget, 705137, 30},
}};

struct Rank
{
    std::uint8_t ClassId;
    std::uint32_t FirstSpellId;
    std::uint32_t SpellId;
    std::uint8_t RequiredLevel;
};

inline constexpr std::array<Rank, 2> Ranks =
{{
    { 31, 805462, 572877, 50 },
    { 31, 805462, 572879, 66 },
}};
}
`

describe("the server's class tables", () => {
  it('reads rows by their struct, with its defaults and enum names', () => {
    expect(readCppArray(HEADER, 'ResourceDisplays')).toEqual([
      { classId: 31, spellId: 680441, displayMaximum: 15, name: 'Earthshaping' },
      { classId: 19, spellId: 804903, displayMaximum: 0, name: 'Templar combo: Judgment, "quoted"' },
    ])
    expect(readCppArray(HEADER, 'ResourceGainRules')).toEqual([
      { classId: 31, firstSpellId: 500402, lastSpellId: 500404, resourceSpellId: 680441, amount: 1, mutation: 'AuraStacks', event: 'Cast', requiredAuraSpellId: 0, chancePercent: 100 },
      { classId: 14, firstSpellId: 524706, lastSpellId: 524706, resourceSpellId: 800058, amount: -1, mutation: 'TriggerSpell', event: 'FirstSuccessfulHostileTarget', requiredAuraSpellId: 705137, chancePercent: 30 },
    ])
    expect(readCppArray(HEADER, 'Ranks')).toHaveLength(2)
    expect(readCppArray(HEADER, 'Missing')).toBeUndefined()
  })

  it('fails on a row it would misread', () => {
    expect(() => readCppArray(HEADER.replace('{31, 680441, 15, "Earthshaping"}', '{31, 680441}'), 'ResourceDisplays')).toThrow(/displayMaximum/)
  })

  it('starts spells.json from every spell they name, and goes in whole', () => {
    const tables = {
      classSpells: [
        { classId: 31, requiredLevel: 1, spellId: 500402 },
        { classId: 31, requiredLevel: 70, spellId: 999 },
      ],
      progression: readCppArray(HEADER, 'Ranks')!,
      resources: { displays: readCppArray(HEADER, 'ResourceDisplays')!, gains: readCppArray(HEADER, 'ResourceGainRules')! },
    }
    const seeds = classTableSpells(tables, 60)
    // Class spells to level 60; every rank, above 60 too; spans whole; aura IDs; no zeros.
    expect(seeds.sort()).toEqual([500402, 500403, 500404, 524706, 572877, 572879, 680441, 705137, 800058, 804903, 805462].sort())
    const file = buildSpellExport(seeds, (id) => (id === 500403 ? undefined : ({ id } as ExportedSpell)), {}, 'v', tables)
    expect(file.spells[500402]).toBeDefined()
    expect(file.spells[500403]).toBeUndefined()
    expect(file.server.classSpells).toBe(tables.classSpells)
    expect(file.server.progression).toContainEqual({ classId: 31, firstSpellId: 805462, spellId: 572879, requiredLevel: 66 })
    expect(file.server.resources?.displays?.[0]).toMatchObject({ spellId: 680441, displayMaximum: 15 })
  })

  it("reads mod-spellbook's trainer offers, and starts the export from them to the level", () => {
    const offers = readCppArray(
      `namespace SpellbookOfferData
{
    struct Offer
    {
        std::uint8_t ClassId;
        std::uint8_t RequiredLevel;
        std::uint32_t FirstSpellId;   // the rank this one upgrades, 0 when it is a first rank
        std::uint32_t SpellId;
    };
    inline constexpr std::array<Offer, 2> Offers =
    {{
        { 21, 10, 0, 808027 },
        { 21, 70, 0, 808878 },
    }};
}`,
      'Offers',
    )
    expect(offers).toEqual([
      { classId: 21, requiredLevel: 10, firstSpellId: 0, spellId: 808027 },
      { classId: 21, requiredLevel: 70, firstSpellId: 0, spellId: 808878 },
    ])
    expect(classTableSpells({ trainerOffers: offers! }, 60)).toEqual([808027])
  })
})

describe('rotation rules', () => {
  const ASSIST = `
namespace CoARotationAssist
{
    enum class RuleCondition : uint8_t { Ready, SelfHealth, Resource };
    struct Rule
    {
        uint16_t Specialization;
        std::string_view Spell;
        RuleCondition When;
        std::string_view Argument;
        uint16_t Threshold;
        bool SelfOnly = false;
    };
}`
  const DATA = `
namespace CoARotationAssist
{
    inline constexpr Rule Rules[] =
    {
        { 1, "Ancestral Roar", RuleCondition::SelfHealth, "", 65, true },
        { 1, "Barbed Spear", RuleCondition::Resource, "energy", 80 },
        { 58, "Hodir's {Wrath}", RuleCondition::Ready, "", 0 }
    };
}`

  it('reads a C array whose struct is in another header, with bools', () => {
    expect(readCppArray(DATA, 'Rules', ASSIST)).toEqual([
      { specialization: 1, spell: 'Ancestral Roar', when: 'SelfHealth', argument: '', threshold: 65, selfOnly: true },
      { specialization: 1, spell: 'Barbed Spear', when: 'Resource', argument: 'energy', threshold: 80, selfOnly: false },
      { specialization: 58, spell: "Hodir's {Wrath}", when: 'Ready', argument: '', threshold: 0, selfOnly: false },
    ])
    expect(() => readCppArray(DATA, 'Rules')).toThrow(/no struct Rule/)
  })
})

describe('talent replacements and taught abilities', () => {
  // Cut down from AscensionTalentReplacementData.h and AscensionTaughtAbilityData.h.
  const REPLACEMENTS = `
struct ReplacementRank
{
    std::uint32_t SpellId;
    std::uint8_t RequiredLevel;
};

struct TalentReplacement
{
    std::uint8_t ClassId;
    std::uint32_t SpecId;
    std::uint32_t ParentSpellId;
    std::uint32_t OriginalSpellId;
    std::array<ReplacementRank, 9> Ranks;
    bool RequiresAura = false;
    std::uint8_t MinAuraStacks = 0;
};

inline constexpr std::array<TalentReplacement, 4> TalentReplacements =
{{
    { 14, 9, 520853, 500028, {{ { 500610, 0 } }} },
    { 17, 18, 570727, 801059, {{
        { 802581, 0 }, { 802582, 18 }, { 0, 0 }
    }} },
    { 32, 0, 572358, 707141, {{ { 803736, 0 } }}, true, 3 },
    { 15, 0, 802272, 680238, {{ { 680376, 0 } }}, true }
}};`
  const TAUGHT = `
struct TaughtAbility
{
    std::uint8_t ClassId;
    std::uint32_t SpecId;
    std::uint8_t RequiredLevel;
    std::uint32_t ParentSpellId;
    std::uint32_t SpellId;
};

inline constexpr std::array<TaughtAbility, 2> TaughtAbilities =
{{
    { 12, 3, 0, 804729, 804834 },
    { 28, 50, 10, 92141, 801384 }
}};`

  it('reads each replacement with its ranks, leaving out empty ranks and unset aura fields', () => {
    expect(readTalentReplacements(REPLACEMENTS)).toEqual([
      { classId: 14, specId: 9, parentSpellId: 520853, originalSpellId: 500028, ranks: [{ spellId: 500610, requiredLevel: 0 }] },
      {
        classId: 17,
        specId: 18,
        parentSpellId: 570727,
        originalSpellId: 801059,
        ranks: [
          { spellId: 802581, requiredLevel: 0 },
          { spellId: 802582, requiredLevel: 18 },
        ],
      },
      { classId: 32, specId: 0, parentSpellId: 572358, originalSpellId: 707141, ranks: [{ spellId: 803736, requiredLevel: 0 }], requiresAura: true, minAuraStacks: 3 },
      { classId: 15, specId: 0, parentSpellId: 802272, originalSpellId: 680238, ranks: [{ spellId: 680376, requiredLevel: 0 }], requiresAura: true },
    ])
    expect(() => readCppArray(REPLACEMENTS, 'TalentReplacements')).toThrow(/nested/)
  })

  it('reads taught abilities, and starts the export from both tables\' spells', () => {
    const taught = readCppArray(TAUGHT, 'TaughtAbilities')
    expect(taught?.[1]).toEqual({ classId: 28, specId: 50, requiredLevel: 10, parentSpellId: 92141, spellId: 801384 })
    const spells = classTableSpells(
      { talentReplacements: readTalentReplacements(REPLACEMENTS), taughtAbilities: taught as never },
      60,
    )
    expect(spells).toEqual(expect.arrayContaining([520853, 500028, 500610, 802582, 572358, 803736, 804729, 804834, 92141, 801384]))
    expect(spells).not.toContain(0)
  })
})

describe('talent proficiencies', () => {
  it('reads the proficiency spells each talent spell teaches', () => {
    const dir = mkdtempSync(join(tmpdir(), 'server-'))
    mkdirSync(join(dir, 'src/server/coa'), { recursive: true })
    writeFileSync(
      join(dir, CLASS_DATA),
      `struct TalentProficiency
{
    std::uint8_t ClassId;
    std::uint32_t TalentSpellId;
    std::uint32_t ProficiencySpellId;
};

inline constexpr std::array<TalentProficiency, 3> TalentProficiencies =
{{
    {12, 803798, 199},
    {12, 803798, 202},
    {18, 803738, 199},
}};
`,
    )
    expect(readTalentProficiencies(dir)).toEqual(new Map([[803798, [199, 202]], [803738, [199]]]))
    expect(readTalentProficiencies(mkdtempSync(join(tmpdir(), 'none-')))).toBeUndefined()
  })
})
