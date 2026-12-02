import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

/** Where CoAC's server source says which release stage opens each raid and difficulty. */
export const RELEASE_POLICY = 'src/server/coa/AscensionRaidReleasePolicy.h'

/**
 * The realm's content stages (Ascension.CallboardCache.ReleaseStage): 0 normal dungeons, 1 Heroic
 * dungeons, 2 Mythic, 3 Zul'Gurub, 4 Molten Core, 5 Onyxia's Lair, 6 Blackwing Lair, 7 Ahn'Qiraj,
 * 8 Naxxramas. Each stage also opens the ones before it.
 */
export interface ReleaseStages {
  /** The stage that opens each raid and world boss map. */
  maps: Map<number, number>
  heroic?: number
  mythic?: number
}

/**
 * Reads the stages from the server's release policy header: its `constexpr ... MapX = 309;` and
 * `StageX = 3;` constants and the `{ MapX, StageX }` pairs of its stage tables.
 */
export function parseReleasePolicy(source: string): ReleaseStages {
  const constants = new Map<string, number>()
  for (const m of source.matchAll(/constexpr\s+[\w:]+\s+(\w+)\s*=\s*(\d+)\s*;/g)) constants.set(m[1]!, Number(m[2]))
  const maps = new Map<number, number>()
  for (const m of source.matchAll(/\{\s*(Map\w+)\s*,\s*(Stage\w+)\s*\}/g)) {
    const map = constants.get(m[1]!)
    const stage = constants.get(m[2]!)
    if (map !== undefined && stage !== undefined && !maps.has(map)) maps.set(map, stage)
  }
  const heroic = constants.get('StageHeroicDungeons')
  const mythic = constants.get('StageMythicDungeons')
  return { maps, ...(heroic !== undefined && { heroic }), ...(mythic !== undefined && { mythic }) }
}

/** The release stages from a server checkout, or undefined when it doesn't have the file. */
export function readReleaseStages(serverDir: string): ReleaseStages | undefined {
  const path = join(serverDir, RELEASE_POLICY)
  if (!existsSync(path)) return undefined
  return parseReleasePolicy(readFileSync(path, 'utf8'))
}
