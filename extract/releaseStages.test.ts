import { describe, expect, it } from 'vitest'
import { isLootReferenceReleased, parseReleasePolicy } from './releaseStages.ts'

const HEADER = `
namespace RaidRelease
{
constexpr std::uint32_t MapZulGurub = 309;
constexpr std::uint32_t MapMoltenCore = 409;
constexpr std::uint32_t MapNaxxramas = 533;
constexpr std::uint32_t MapSetis = 880;
constexpr std::uint32_t StageHeroicDungeons = 1;
constexpr std::uint32_t StageMythicDungeons = 2;
constexpr std::uint32_t StageZulGurub = 3;
constexpr std::uint32_t StageMoltenCore = 4;
constexpr std::uint32_t StageNaxxramas = 8;
constexpr std::array<RaidStage, 3> RaidStages = {{
    { MapZulGurub, StageZulGurub },
    { MapSetis, StageZulGurub },
    { MapMoltenCore, StageMoltenCore }
}};
constexpr std::array<RaidStage, 2> RaidLootStages = {{
    { MapZulGurub, StageZulGurub },
    { MapNaxxramas, StageNaxxramas }
}};
}`

describe('parseReleasePolicy', () => {
  it('reads the stage of each raid map and of the dungeon difficulties', () => {
    const stages = parseReleasePolicy(HEADER)
    expect([...stages.maps].sort((a, b) => a[0] - b[0])).toEqual([
      [309, 3],
      [409, 4],
      [533, 8],
      [880, 3],
    ])
    expect(stages.heroic).toBe(1)
    expect(stages.mythic).toBe(2)
  })

  it('reads the stages in which the server rolls a loot table', () => {
    const stages = parseReleasePolicy(`
constexpr std::uint32_t StageMythicDungeons = 2;
constexpr std::uint32_t StageMoltenCore = 4;
constexpr std::int32_t MythicStageWorldBossLoot = 978060;
constexpr std::int32_t MoltenCoreStageWorldBossLoot = 978064;
constexpr bool IsLootReferenceReleased(std::int32_t reference, std::uint32_t releasedStage)
{
    if (reference == MythicStageWorldBossLoot)
        return releasedStage >= StageMythicDungeons && releasedStage < StageMoltenCore;
    if (reference == MoltenCoreStageWorldBossLoot)
        return releasedStage >= StageMoltenCore;
    return true;
}`)
    expect(stages.lootReferences).toEqual([
      { reference: 978060, from: 2, until: 4 },
      { reference: 978064, from: 4 },
    ])
    const rolled = (reference: number) => [0, 1, 2, 3, 4, 8].filter((s) => isLootReferenceReleased(stages, reference, s))
    expect(rolled(978060)).toEqual([2, 3])
    expect(rolled(978064)).toEqual([4, 8])
    expect(rolled(24003)).toEqual([0, 1, 2, 3, 4, 8])
  })

  it('has no staged loot tables in a header without IsLootReferenceReleased', () => {
    expect(parseReleasePolicy(HEADER).lootReferences).toEqual([])
  })
})
