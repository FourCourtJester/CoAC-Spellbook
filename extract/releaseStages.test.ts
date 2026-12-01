import { describe, expect, it } from 'vitest'
import { parseReleasePolicy } from './releaseStages.ts'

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
})
