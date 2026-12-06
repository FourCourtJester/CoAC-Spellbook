import { describe, expect, it } from 'vitest'
import type { ExportedSpell } from '../../src/data/spellSchema.ts'
import { classTableSpells, readCppArray } from './classTables.ts'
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
