import { readFileSync } from 'node:fs'
import type { MapInfo } from '../../src/data/schema.ts'

export interface ContentConfig {
  /** Highest phase to include. */
  currentPhase: number
  /** Phase of maps not listed in `maps`. */
  defaultPhase: number
  /** What to do with sources whose location is unknown (unspawned creatures, item-started quests). */
  unplacedSources: 'exclude' | 'include'
  /** Lowest item quality to include (0 Poor, 1 Common, 2 Uncommon, ...). */
  minQuality: number
  /**
   * Content phases in order. `levelCap` is the highest required level obtainable in that phase;
   * it carries forward to later phases that omit it.
   */
  phases: { phase: number; name: string; levelCap?: number }[]
  maps: MapInfo[]
  /**
   * Pins the phase of individual sources, keyed "type:id" (type is drop, object, vendor, quest or
   * container). Use it for vendors and quests whose location says nothing about their content.
   */
  sourcePhases: Record<string, number>
  /** Item IDs always included, regardless of sources. */
  includeItems: number[]
  /** Item IDs never included. */
  excludeItems: number[]
}

export function loadContentConfig(path: string): ContentConfig {
  const raw = JSON.parse(readFileSync(path, 'utf8')) as Partial<ContentConfig>
  const config: ContentConfig = {
    currentPhase: raw.currentPhase ?? 1,
    defaultPhase: raw.defaultPhase ?? 99,
    unplacedSources: raw.unplacedSources ?? 'exclude',
    minQuality: raw.minQuality ?? 0,
    phases: raw.phases ?? [],
    maps: raw.maps ?? [],
    sourcePhases: Object.fromEntries(
      Object.entries(raw.sourcePhases ?? {}).filter(([key]) => !key.startsWith('$')),
    ) as Record<string, number>,
    includeItems: raw.includeItems ?? [],
    excludeItems: raw.excludeItems ?? [],
  }
  if (config.unplacedSources !== 'exclude' && config.unplacedSources !== 'include') {
    throw new Error(`${path}: unplacedSources must be "exclude" or "include"`)
  }
  const seen = new Set<number>()
  for (const m of config.maps) {
    if (seen.has(m.id)) throw new Error(`${path}: map ${m.id} is listed twice`)
    seen.add(m.id)
  }
  return config
}

export function mapPhaseLookup(config: ContentConfig): (map: number) => number {
  const phases = new Map(config.maps.map((m) => [m.id, m.phase]))
  return (map) => phases.get(map) ?? config.defaultPhase
}

/**
 * Earliest phase whose level cap allows an item's required level. Returns Infinity when no phase
 * does. With no caps configured, every item fits phase 1.
 */
export function levelPhaseLookup(config: ContentConfig): (requiredLevel: number) => number {
  const phases = [...config.phases].sort((a, b) => a.phase - b.phase)
  return (requiredLevel) => {
    let cap = Infinity
    for (const p of phases) {
      if (p.levelCap !== undefined) cap = p.levelCap
      if (requiredLevel <= cap) return p.phase
    }
    return phases.length ? Infinity : 1
  }
}
