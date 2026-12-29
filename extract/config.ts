import { readFileSync } from 'node:fs'
import type { MapInfo } from '../schema/schema.ts'
import type { ExtraSource } from './sources.ts'

export interface VendorList {
  /** First and last npc_vendor entry of the range. */
  entries: [number, number]
  name: string
  /** Creature entries of the NPCs that open the lists; their spawns give the location. */
  npcs?: number[]
  phase?: number
  /**
   * Whether the phase's item level cap applies to what the lists sell. False for vendors whose
   * gear is above the loot cap on purpose (the Mark of Triumph epics are item level 64).
   */
  itemLevelCap?: boolean
}

export interface ContentConfig {
  /** Highest phase to include. */
  currentPhase: number
  /**
   * A coming phase to preview: what it adds goes to preview.json, apart from the live data. Omit it
   * for no preview; ignored once currentPhase reaches it.
   */
  previewPhase?: number
  /** Phase of maps not listed in `maps`. */
  defaultPhase: number
  /** What to do with sources whose location is unknown (unspawned creatures, item-started quests). */
  unplacedSources: 'exclude' | 'include'
  /** Lowest item quality to include (0 Poor, 1 Common, 2 Uncommon, ...). */
  minQuality: number
  /**
   * Content phases in order. `levelCap` is the highest required level obtainable in that phase,
   * and `itemLevelCap` the highest item level: one number, or caps by quality with a default
   * (`{ "default": 65, "epic": 61 }`: dungeon blues reach 65, heroic epics 61). Both carry forward
   * to later phases that omit them, so raise them by hand as the server opens more.
   */
  phases: { phase: number; name: string; levelCap?: number; itemLevelCap?: ItemLevelCap }[]
  maps: MapInfo[]
  /**
   * Pins the phase of individual sources, keyed "type:id" (type is drop, object, vendor, quest or
   * container). Use it for vendors and quests whose location says nothing about their content.
   */
  sourcePhases: Record<string, number>
  /**
   * Lowest phase for each difficulty ("1" Heroic, "2" Mythic, "3" Ascended). A drop is available
   * from the later of its map's phase and its difficulty's phase.
   */
  difficultyPhases: Record<string, number>
  /**
   * Difficulties that open later on one map than elsewhere: map ID, then difficulty, to its phase
   * (Zul'Gurub opens on Normal alone).
   */
  mapDifficultyPhases: Record<string, Record<string, number>>
  /** Reputations earned only from a phase's content: faction ID to that phase. Quests asking for a rank wait for it. */
  factionPhases: Record<string, number>
  /** Phase of PvP gear (items that need an honor rank). Omit to treat PvP gear like any other. */
  pvpPhase?: number
  /**
   * Stats that mark an item as PvP gear, for example resilienceRating. Such items wait for
   * pvpPhase when vendors sell them; from any other source (crafting, Worldforged pickups, drops,
   * quests) they are included.
   */
  pvpStats: string[]
  /** Crafting from recipe items: which professions count, and the highest skill rank available. */
  /**
   * `maxUpgradeSteps`: how many quality tiers a profession upgrade kit can raise a crafted item
   * (CoA.Crafting.MaxUpgradeSteps on the server: 1 Refined, 2 Superior, 3 Masterwork). Default 2.
   */
  crafting?: { skills: Record<string, string>; maxSkillRank: number; maxUpgradeSteps?: number }
  /**
   * Vendor lists that scripts open (npc_vendor entries with no creature of their own), with a name,
   * the NPCs that open them (for location), and optionally a phase.
   */
  vendorLists: VendorList[]
  /**
   * Crafts learned in ways the data doesn't record (scripted objects, NPC conversations), with
   * where: for example Smelt Dark Iron at the Spectral Chalice in Blackrock Depths.
   */
  extraCrafts: { spell: number; name: string; maps?: number[] }[]
  /**
   * Sources the server data doesn't hold, for materials the core hands out in code (High-Risk
   * mining and drops), so what's made from them isn't held back.
   */
  extraSources: ExtraSource[]
  /** reference_loot_template entries to ignore, for shared loot pools that don't drop on the realm. */
  excludeReferences: number[]
  /**
   * Items a vendor's npc_vendor list holds that it doesn't sell on the realm, by vendor entry:
   * Lhara's Outland and Northrend materials at the Darkmoon Faire.
   */
  excludeVendorItems: Record<string, number[]>
  /** Item IDs always included, regardless of sources. */
  includeItems: number[]
  /**
   * Sources whose gear is above the item level cap on purpose, written "type:id" like
   * sourcePhases ("quest:8574"). Vendor lists say so with their own itemLevelCap: false.
   */
  uncappedSources: string[]
  /** Maps whose loot is above the item level cap: the world boss encounters drop their own gear. */
  uncappedMaps: number[]
  /** Maps of creatures the data can't place (bosses summoned mid-encounter), by creature entry. */
  creatureMaps: Record<string, number[]>
  /** Item IDs never included. */
  excludeItems: number[]
}

export function loadContentConfig(path: string): ContentConfig {
  const raw = JSON.parse(readFileSync(path, 'utf8')) as Partial<ContentConfig>
  const config: ContentConfig = {
    currentPhase: raw.currentPhase ?? 1,
    ...(raw.previewPhase !== undefined && { previewPhase: raw.previewPhase }),
    defaultPhase: raw.defaultPhase ?? 99,
    unplacedSources: raw.unplacedSources ?? 'exclude',
    minQuality: raw.minQuality ?? 0,
    phases: raw.phases ?? [],
    maps: raw.maps ?? [],
    sourcePhases: withoutComments(raw.sourcePhases ?? {}),
    difficultyPhases: withoutComments(raw.difficultyPhases ?? {}),
    mapDifficultyPhases: withoutComments(raw.mapDifficultyPhases ?? {}),
    factionPhases: withoutComments(raw.factionPhases ?? {}),
    pvpPhase: raw.pvpPhase,
    pvpStats: raw.pvpStats ?? [],
    crafting: raw.crafting && { ...raw.crafting, skills: withoutComments(raw.crafting.skills) },
    vendorLists: raw.vendorLists ?? [],
    excludeReferences: raw.excludeReferences ?? [],
    excludeVendorItems: Object.fromEntries(
      Object.entries((raw.excludeVendorItems ?? {}) as Record<string, unknown>).filter(
        (e): e is [string, number[]] => !e[0].startsWith('$') && Array.isArray(e[1]),
      ),
    ),
    extraCrafts: raw.extraCrafts ?? [],
    extraSources: raw.extraSources ?? [],
    includeItems: raw.includeItems ?? [],
    creatureMaps: Object.fromEntries(
      Object.entries((raw.creatureMaps ?? {}) as Record<string, unknown>).filter(
        (e): e is [string, number[]] => !e[0].startsWith('$') && Array.isArray(e[1]),
      ),
    ),
    uncappedSources: (raw.uncappedSources ?? []).filter((s: unknown) => typeof s === 'string' && !s.startsWith('$')),
    uncappedMaps: (raw.uncappedMaps ?? []).filter((m: unknown) => typeof m === 'number'),
    excludeItems: raw.excludeItems ?? [],
  }
  for (const extra of config.extraSources) {
    if (typeof extra.item !== 'number' || (extra.type !== 'object' && extra.type !== 'drop') || !extra.name) {
      throw new Error(`${path}: extraSources entries need an item, a type of "object" or "drop", and a name`)
    }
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

/** Drops "$comment" keys from a JSON object. */
function withoutComments<T>(obj: Record<string, T>): Record<string, T> {
  return Object.fromEntries(Object.entries(obj).filter(([key]) => !key.startsWith('$')))
}

/**
 * Phase overrides for sources: the explicit sourcePhases, plus every entry of a vendor list
 * that has a phase.
 */
export function sourcePhaseOverrides(config: ContentConfig): Record<string, number> {
  const out: Record<string, number> = {}
  for (const list of config.vendorLists) {
    if (list.phase === undefined) continue
    for (let e = list.entries[0]; e <= list.entries[1]; e++) out[`vendor:${e}`] = list.phase
  }
  return { ...out, ...config.sourcePhases }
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

/** One item level cap, or caps by quality name with a default. */
export type ItemLevelCap = number | ({ default?: number } & Partial<Record<QualityName, number>>)

const QUALITY_NAMES = ['poor', 'common', 'uncommon', 'rare', 'epic', 'legendary', 'artifact', 'heirloom'] as const
type QualityName = (typeof QUALITY_NAMES)[number]

function capFor(cap: ItemLevelCap, quality: number): number | undefined {
  if (typeof cap === 'number') return cap
  return cap[QUALITY_NAMES[quality] as QualityName] ?? cap.default
}

/** Earliest phase whose item level cap (for the item's quality) allows its item level; Infinity when none does. */
export function itemLevelPhaseLookup(config: ContentConfig): (itemLevel: number, quality: number) => number {
  const phases = [...config.phases].sort((a, b) => a.phase - b.phase)
  return (itemLevel, quality) => {
    let cap = Infinity
    for (const p of phases) {
      const c = p.itemLevelCap === undefined ? undefined : capFor(p.itemLevelCap, quality)
      if (c !== undefined) cap = c
      if (itemLevel <= cap) return p.phase
    }
    return phases.length ? Infinity : 1
  }
}
