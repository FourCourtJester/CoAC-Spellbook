/**
 * Extracts item data into data/.
 *
 *   npm run data:extract -- [--phase N] [--config config/content.json] [--out data]
 *                           [--world work/cache/world] [--package-only] [--no-preview]
 *
 * With a previewPhase in the config, it first extracts the items at that phase into work/preview
 * (this script again, with --items-only), and writes what the phase adds to data/preview.json.
 *
 * By default it reads the table dumps written by `npm run data:build-db`, which include every SQL
 * update and module the server applies. With --package-only it reads the world package zip
 * directly instead: no MySQL needed, but the data then lacks those updates.
 */
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { createReadStream, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { parseArgs } from 'node:util'
import { SCHEMA_VERSION, STAT_KEYS, type Consumable, type Enchant, type Item, type ItemDataFile, type PreviewDataFile } from '../schema/schema.ts'
import {
  type ContentConfig,
  itemLevelPhaseLookup,
  levelPhaseLookup,
  loadContentConfig,
  mapPhaseLookup,
  sourcePhaseOverrides,
} from './config.ts'
import { ClientData } from './clientData.ts'
import { DumpArchive, DumpDirectory, type Row, type TableSource } from './dumpArchive.ts'
import { enrichItems } from './enrich.ts'
import { isGear, toItem } from './items.ts'
import { readCharacters } from './characters.ts'
import { talentConditionalsReport } from './talentReport.ts'
import { itemScalingReport, readLadders } from './itemScaling.ts'
import { DbcFile } from './dbc.ts'
import { isLootReferenceReleased, type ReleaseStages, readReleaseStages, RELEASE_POLICY } from './releaseStages.ts'
import { readClassClientInfo } from './classClient.ts'
import { racialSpells, readRacials } from './racials.ts'
import { petFamilySpells } from './petSpells.ts'
import { buildSpellExport, readSpellServerTables } from './spellExport.ts'
import { readClassBuffs } from './classBuffs.ts'
import { readRaidAuras } from './raidAuras.ts'
import { classTableSpells, readBaselineProficiencies, readClassTables, readTalentProficiencies } from './classTables.ts'
import { readScriptSources, scriptSpells } from './scriptSpells.ts'
import { liveTagAt, previousManifest, releaseFor } from './release.ts'
import { auraLinks, readTalentPoints, readTalents } from './talents.ts'
import { createPhaseResolver } from './phases.ts'
import { buildPreview } from './preview.ts'
import { scriptInstances } from './placement.ts'
import { collapseSources, collectSources, type RawSource } from './sources.ts'
import { blockedCrafts } from './blockedCrafts.ts'
import { consumableEffects, readSpellGroups } from './consumables.ts'
import { auraProc, readEnchantProcs, readSpellProcs } from './procs.ts'
import { ENCHANT_TYPE_EQUIP_SPELL, enchantCrafts, enchantEffects, equipSpellStats, enchantShownText, enchantTarget, enchantsGear } from './enchants.ts'

interface Baseline {
  archive: string
  sha256: string
  sourceRevision: string
  tables: Record<string, { columns: string[]; content: { rows: number } }>
}

const { values: args } = parseArgs({
  options: {
    server: { type: 'string', default: 'work/server' },
    world: { type: 'string', default: 'work/cache/world' },
    'package-only': { type: 'boolean', default: false },
    config: { type: 'string', default: 'config/content.json' },
    phase: { type: 'string' },
    out: { type: 'string', default: 'data' },
    dbc: { type: 'string', default: 'work/dbc' },
    'no-preview': { type: 'boolean', default: false },
    /** Writes items.json alone, with no preview, spells, auras or reports: the preview's own run. */
    'items-only': { type: 'boolean', default: false },
  },
})

const itemsOnly = args['items-only']!
const log = (msg: string) => console.log(`[${itemsOnly ? 'preview' : 'extract'}] ${msg}`)
const PREVIEW_DIR = 'work/preview'

/** Extracts the items as they are in a coming phase, in a process of its own. */
function extractAtPhase(phase: number): ItemDataFile {
  const passed = [
    '--server', args.server!, '--world', args.world!, '--config', args.config!, '--dbc', args.dbc!,
    ...(args['package-only'] ? ['--package-only'] : []),
  ]
  execFileSync(
    process.execPath,
    ['--import', 'tsx', 'extract/main.ts', ...passed, '--phase', String(phase), '--out', PREVIEW_DIR, '--items-only'],
    { stdio: 'inherit' },
  )
  return JSON.parse(readFileSync(join(PREVIEW_DIR, 'items.json'), 'utf8')) as ItemDataFile
}

async function sha256File(path: string): Promise<string> {
  const hash = createHash('sha256')
  for await (const chunk of createReadStream(path)) hash.update(chunk as Buffer)
  return hash.digest('hex')
}

/**
 * Takes the stage of each raid and world boss map, and of Heroic and Mythic difficulty, from the
 * server source, so the config can't drift from the server. Reports what it changed.
 */
function applyReleaseStages(config: ContentConfig, stages: ReleaseStages | undefined) {
  if (!stages) {
    log(`${RELEASE_POLICY} isn't in the server checkout: using the map phases in the config. Re-run npm run data:fetch.`)
    return
  }
  const changed: string[] = []
  for (const map of config.maps) {
    const stage = stages.maps.get(map.id)
    if (stage === undefined || stage === map.phase) continue
    changed.push(`${map.name} ${map.phase} -> ${stage}`)
    map.phase = stage
  }
  for (const [map, stage] of stages.maps) {
    if (!config.maps.some((m) => m.id === map)) changed.push(`map ${map} (stage ${stage}) isn't listed in the config`)
  }
  const setDifficulty = (key: string, stage: number | undefined) => {
    if (stage === undefined || config.difficultyPhases[key] === stage) return
    changed.push(`difficulty ${key} ${config.difficultyPhases[key] ?? '-'} -> ${stage}`)
    config.difficultyPhases[key] = stage
  }
  setDifficulty('1', stages.heroic)
  setDifficulty('2', stages.mythic)
  setDifficulty('3', stages.mythic)
  log(
    `Release stages from the server: ${stages.maps.size} raid and world boss maps` +
      (changed.length ? `; the config differed: ${changed.join(', ')}` : ', matching the config'),
  )
}

/**
 * Leaves out the loot tables the server doesn't roll in the current phase, such as the Treasures of
 * Azeroth world boss pools: Setis and Azuregos at the Mythic and Zul'Gurub stages, every world boss
 * from Molten Core on.
 */
function excludeUnreleasedLoot(config: ContentConfig, stages: ReleaseStages | undefined) {
  if (!stages) return
  const excluded: number[] = []
  for (const { reference } of stages.lootReferences) {
    if (isLootReferenceReleased(stages, reference, config.currentPhase)) continue
    excluded.push(reference)
    if (!config.excludeReferences.includes(reference)) config.excludeReferences.push(reference)
  }
  if (stages.lootReferences.length) {
    log(
      `Staged loot tables: ${stages.lootReferences.length}` +
        (excluded.length ? `; not rolled in phase ${config.currentPhase}: ${excluded.join(', ')}` : ', all rolled in this phase'),
    )
  }
}

async function main() {
  const pkgDir = join(args.server!, 'data/coa-world')
  if (!existsSync(join(pkgDir, 'baseline.json'))) {
    throw new Error(
      `No server data in ${args.server}. On a fresh checkout, run the whole pipeline once (Docker must be running):\n` +
        '  npm run data:docker\n' +
        'After that, npm run data:extract works on its own.',
    )
  }
  const baseline = JSON.parse(readFileSync(join(pkgDir, 'baseline.json'), 'utf8')) as Baseline
  const config = loadContentConfig(args.config!)
  if (args.phase !== undefined) config.currentPhase = Number(args.phase)
  const previewPhase = config.previewPhase
  const next =
    previewPhase !== undefined && previewPhase > config.currentPhase && !itemsOnly && !args['no-preview']
      ? extractAtPhase(previewPhase)
      : undefined
  const releaseStages = readReleaseStages(args.server!)
  applyReleaseStages(config, releaseStages)
  excludeUnreleasedLoot(config, releaseStages)
  const phaseOf = mapPhaseLookup(config)
  const levelPhase = levelPhaseLookup(config)
  const itemLevelPhase = itemLevelPhaseLookup(config)
  const uncappedSources = new Set(config.uncappedSources)
  const uncappedMaps = new Set(config.uncappedMaps)
  const uncappedMapSource = (s: RawSource) => s.maps.length > 0 && s.maps.every((m) => uncappedMaps.has(m))
  const packageOnly = args['package-only']

  let archive: TableSource
  let serverCommit: string | undefined
  if (packageOnly) {
    const archivePath = join(pkgDir, baseline.archive)
    log(`Reading ${archivePath} directly (no SQL updates applied)`)
    if ((await sha256File(archivePath)) !== baseline.sha256) {
      throw new Error(`${archivePath} does not match its baseline checksum. Re-run npm run data:fetch.`)
    }
    archive = await DumpArchive.open(archivePath)
  } else {
    const buildInfo = join(args.world!, 'build.json')
    if (!existsSync(buildInfo)) {
      throw new Error(
        `${args.world} has no database build. Run the build step first (Docker must be running):\n` +
          '  npm run data:build-db:docker\n' +
          'or the whole pipeline with npm run data:docker.',
      )
    }
    serverCommit = (JSON.parse(readFileSync(buildInfo, 'utf8')) as { serverCommit?: string }).serverCommit
    log(`Reading database build in ${args.world}`)
    archive = new DumpDirectory(args.world!)
  }
  // Level-scaled spell values are shown at the current phase's level cap.
  const capPhase = [...config.phases].filter((p) => p.phase <= config.currentPhase && p.levelCap).at(-1)
  const loaded = ClientData.tryLoad(args.dbc!, { playerLevel: capPhase?.levelCap ?? 60 })
  const client = typeof loaded === 'string' ? undefined : loaded
  if (client) log(`Reading client data from ${args.dbc}`)
  else log(`No client data (${loaded}): no spell text, set bonuses or random enchant rolls; crafting by recipe name`)

  // Before anything reads a spell: the server's own rows and texts replace the client's.
  const spellServer = client ? await readSpellServerTables(archive) : {}
  if (client) {
    const { replaced, added, texts } = client.applyServerSpells(spellServer.overrides, spellServer.descriptions)
    log(`Server spell changes: ${replaced} spells replaced, ${added} added, ${texts} descriptions`)
  }

  const scriptsDir = join(args.server!, 'src/server/scripts')
  let scriptInstance = new Map<string, string>()
  if (existsSync(scriptsDir)) {
    scriptInstance = scriptInstances(args.server!)
    log(`Read ${scriptInstance.size} creature scripts from the server source`)
  } else {
    log(`${scriptsDir} is missing; scripted bosses can't be placed. Re-run npm run data:fetch.`)
  }
  // Enchant spells go through the crafting sources as crafts of a stand-in item (minus the spell
  // ID): recipes, trainers, quests and "Use:" items (armor kits, arcanums) all apply.
  const enchantSpells = client?.enchantSpells() ?? []
  const { sources: rawSources, quests, upgrades } = await collectSources(archive, {
    craftSpells: client ? [...client.craftSpells(), ...enchantCrafts(enchantSpells)] : undefined,
    taughtBy: client ? (spell) => client.taughtBy(spell) : undefined,
    extraCrafts: config.extraCrafts,
    extraSources: config.extraSources,
    extendedCost: client?.hasExtendedCosts() ? (id) => client.extendedCostInfo(id) : undefined,
    scriptInstance,
    creatureMaps: config.creatureMaps,
    vendorLists: config.vendorLists,
    excludeReferences: config.excludeReferences,
    excludeVendorItems: config.excludeVendorItems,
    crafting: config.crafting,
    log,
  })
  const { sourcePhase } = createPhaseResolver(rawSources, quests, phaseOf, {
    overrides: sourcePhaseOverrides(config),
    difficultyPhases: config.difficultyPhases,
    mapDifficultyPhases: config.mapDifficultyPhases,
    factionPhases: config.factionPhases,
    levelPhase,
    firstPhase: Math.min(...config.phases.map((p) => p.phase)),
  })

  log(`Reading items (content phase <= ${config.currentPhase})`)
  const include = new Set(config.includeItems)
  const exclude = new Set(config.excludeItems)
  const items: Item[] = []
  const unknownStats: string[] = []
  const refs = new Map<number, [name: string, quality: number, displayId: number, buyPrice: number]>()
  // PvP gear. Honor-rank gear is PvP whatever its source. Gear with a stat listed in pvpStats
  // (resilience) only counts as PvP from vendors: the PvP vendors sell it, while crafted gear,
  // Worldforged pickups (Ring of Embered Thought), drops and quest rewards with it are not PvP.
  const pvpStatTypes = new Set(
    Object.entries(STAT_KEYS)
      .filter(([, key]) => config.pvpStats.includes(key))
      .map(([type]) => Number(type)),
  )
  const hasPvpStat = (row: Record<string, unknown>) => {
    for (let i = 1; i <= 10; i++) {
      if (Number(row[`stat_value${i}`]) && pvpStatTypes.has(Number(row[`stat_type${i}`]))) return true
    }
    return false
  }
  /** Sources that could not be placed, with the gear items that have no other source. */
  const unplaced = new Map<string, { name: string; items: { id: number; name: string; itemLevel: number }[] }>()
  const counts = { gear: 0, noSource: 0, unplacedOnly: 0, laterPhase: 0, belowQuality: 0, overLevelCap: 0 }

  const consumableRows: Row[] = []
  const spellProc = client ? (spell: number) => client.spellProcInfo(spell) : undefined
  const { rows, columns } = await archive.readTable('item_template', (row) => {
    // Every item's name, quality and display, for items the data refers to (set pieces,
    // crafting materials, tokens in prices) whether or not they are gear.
    refs.set(Number(row.entry), [String(row.name), Number(row.Quality), Number(row.displayid), Number(row.BuyPrice) || 0])
    // Consumables, and trade goods for the Ranger's Weapon Crafts.
    if (Number(row.class) === 0 || Number(row.class) === 7) consumableRows.push(row)
    if (!isGear(row)) return
    counts.gear++
    const id = Number(row.entry)
    if (exclude.has(id)) return
    if (Number(row.Quality) < config.minQuality && !include.has(id)) {
      counts.belowQuality++
      return
    }

    let minPhase = levelPhase(Number(row.RequiredLevel))
    if (config.pvpPhase !== undefined && Number(row.requiredhonorrank) > 0) minPhase = Math.max(minPhase, config.pvpPhase)
    const pvpPhase = config.pvpPhase !== undefined && hasPvpStat(row) ? config.pvpPhase : undefined
    // The item level cap is the server's limit on loot (drops, vendors, quests). Crafting isn't
    // loot: crafted gear and its kit upgrades are made at any item level (a Superior Robe of the
    // Archmage, item level 68, is live while heroic loot stops at 61).
    const capPhase = itemLevelPhase(Number(row.ItemLevel), Number(row.Quality))
    const crafted = (s: RawSource) => s.type === 'crafted' || (s.type === 'upgrade' && s.name?.endsWith('upgrade kit'))
    const uncappedVendor = (s: RawSource) =>
      s.type === 'vendor' && config.vendorLists.some((l) => l.itemLevelCap === false && s.id >= l.entries[0] && s.id <= l.entries[1])
    const uncapped = (s: RawSource) =>
      crafted(s) || uncappedVendor(s) || uncappedMapSource(s) || uncappedSources.has(`${s.type}:${s.id}`)
    const phaseOfSource = (s: RawSource) => {
      let phase = sourcePhase(s)
      if (pvpPhase !== undefined && s.type === 'vendor') phase = Math.max(phase, pvpPhase)
      if (!uncapped(s)) phase = Math.max(phase, capPhase)
      return phase
    }
    if (minPhase > config.currentPhase && !include.has(id)) {
      counts.overLevelCap++ // or PvP
      return
    }

    const raw = rawSources.get(id) ?? []
    const available = raw.filter((s) => {
      const phase = phaseOfSource(s)
      if (phase === Infinity) return config.unplacedSources === 'include'
      return phase <= config.currentPhase
    })

    if (available.length === 0 && !include.has(id)) {
      if (raw.length === 0) counts.noSource++
      else if (raw.every((s) => sourcePhase(s) === Infinity)) {
        // Sources the item level cap would shut anyway (Outland quests, Worldforged ranks above
        // the cap) aren't worth placing: leave them out of the report.
        const reportable = raw.filter((s) => uncapped(s) || capPhase <= config.currentPhase)
        if (reportable.length === 0) {
          counts.overLevelCap++
          return
        }
        counts.unplacedOnly++
        for (const key of new Set(reportable.map((s) => `${s.type}:${s.id}`))) {
          let entry = unplaced.get(key)
          if (!entry) unplaced.set(key, (entry = { name: raw.find((s) => `${s.type}:${s.id}` === key)!.name, items: [] }))
          entry.items.push({ id, name: String(row.name), itemLevel: Number(row.ItemLevel) })
        }
      }
      else counts.laterPhase++
      return
    }

    // Only list maps that are open in this phase.
    const open = available.map((s) => ({
      ...s,
      maps: s.maps.filter((m) => phaseOf(m) <= config.currentPhase),
    }))
    const phases = available.map((s) => phaseOfSource(s)).filter((p) => p !== Infinity)
    // Vendors charge the item's buy price in money, on top of any tokens.
    const money = Number(row.BuyPrice)
    const priced = money > 0 ? open.map((s) => (s.type === 'vendor' ? { ...s, cost: { money, ...s.cost } } : s)) : open
    const icon = client?.itemIcon(Number(row.displayid))
    items.push({
      ...toItem(row, (item, type) => unknownStats.push(`${item}:${type}`), spellProc),
      ...(icon && { icon }),
      sources: collapseSources(priced),
      phase: Math.max(minPhase === Infinity ? 1 : minPhase, phases.length ? Math.min(...phases) : 1),
    })
  })
  // Random enchant groups: item_enchantment_template maps a group to its possible rolls.
  const randomGroups = new Map<number, { ench: number; chance: number }[]>()
  if (archive.has('item_enchantment_template')) {
    await archive.readTable('item_enchantment_template', (r) => {
      const group = Number(r.entry)
      let list = randomGroups.get(group)
      if (!list) randomGroups.set(group, (list = []))
      list.push({ ench: Number(r.ench), chance: Number(r.chance) })
    })
  }
  // Proc rates for simulators: the server's spell_proc and spell_enchant_proc_data.
  const spellProcs = await readSpellProcs(archive)
  const enchantProcs = await readEnchantProcs(archive)
  if (client && (!spellProcs || !enchantProcs)) {
    log('Procs: no spell_proc or spell_enchant_proc_data table in the world data; rates come from Spell.dbc. Rebuild it to add them.')
  }
  // Which buffs stack (consumables), and the server's spell tables for spells.json.
  const spellGroups = await readSpellGroups(archive)
  const level = capPhase?.levelCap ?? 60
  const effectTypes = client ? (spell: number) => client.spellEffects(spell).map((e) => e.effect) : undefined
  const baselineProficiencies = readBaselineProficiencies(args.server!)
  if (!baselineProficiencies) log('AscensionLiveBaselineData.h has no Proficiencies in the server checkout: class weapon skills come from the class spell tables alone.')
  const characters = (await readCharacters(archive, level, readClassClientInfo(args.dbc!), effectTypes, baselineProficiencies)) ?? {
    level,
    classes: [],
    races: [],
  }
  // Talent trees, from the client's talent catalog, and the points to spend in them, with the
  // auras the server links to theirs.
  const links = auraLinks(spellServer.linked)
  // Weapons and armor talents teach (Shieldlord's Strength: two-handed maces).
  const taught = readTalentProficiencies(args.server!)
  if (!taught) log('AscensionCustomClassData.h has no TalentProficiencies in the server checkout: talents teach no weapons or armor.')
  const talents = client ? readTalents(args.dbc!, client, level, links, taught) : new Map()
  const talentPoints = args.dbc ? readTalentPoints(args.dbc, level) : new Map()
  for (const cls of characters.classes) {
    const list = talents.get(cls.id)
    if (list?.length) cls.talents = list
    const points = talentPoints.get(cls.id)
    if (points && list?.length) cls.talentPoints = points
  }
  // Racial passives that change stats.
  if (client) {
    const racials = readRacials(
      client,
      characters.races.map((r) => r.id),
      characters.classes.map((c) => c.id),
      links,
    )
    for (const race of characters.races) {
      const traits = racials.get(race.id)
      if (traits?.length) race.traits = traits
    }
  }
  // The server's class spells, rank progression and custom resources (src/server/coa).
  const classTables = client ? readClassTables(args.server!) : {}
  // Stances and long self buffs, as conditionals.
  if (client) {
    const buffs = readClassBuffs(client, classTables, { members: spellServer.groupMembers, rules: spellServer.groupRules }, talents, level)
    for (const cls of characters.classes) {
      const list = buffs.get(cls.id)
      if (list?.length) cls.buffs = list
    }
  }
  // Every buff and debuff the classes put on units, with the server's stacking rules, for Vanguard.
  const scriptRefs = client ? scriptSpells(readScriptSources(args.server!), (id) => client.hasSpell(id)) : []
  const auraFile = client && !itemsOnly
    ? readRaidAuras(client, classTables, spellServer, talents, characters.classes, level, { dataVersion: '' }, scriptRefs)
    : undefined
  if (auraFile) {
    const kinds = auraFile.auras.reduce<Record<string, number>>((n, a) => ((n[a.kind] = (n[a.kind] ?? 0) + 1), n), {})
    log(
      `Auras: ${auraFile.auras.length} for raid planners (${Object.entries(kinds).map(([k, n]) => `${n} ${k}s`).join(', ')}), ` +
        `${Object.keys(auraFile.groups).length} spell groups, ${auraFile.clashes.length} clashing pairs`,
    )
    const ids = new Set(auraFile.auras.map((a) => a.id))
    for (const id of [2000180, 2000181, 2000182, 2000183, 2000184]) {
      const group = auraFile.groups[id]
      if (!group) continue
      const missing = group.spells.filter((s) => !ids.has(s))
      if (missing.length) log(`  Raid group ${id}: no class gives ${missing.map((s) => `${s}`).join(', ')}`)
    }
  }
  if (characters.classes.length) {
    const talentCount = characters.classes.reduce((n, c) => n + (c.talents?.length ?? 0), 0)
    const buffCount = characters.classes.reduce((n, c) => n + (c.buffs?.length ?? 0), 0)
    log(
      `Characters: ${characters.classes.length} classes, ${characters.races.length} races at level ${level}` +
        (talentCount
          ? `, ${talentCount} talents` +
            (talentPoints.size ? '' : ' (no CharacterAdvancementEssence.dbc: the planner assumes 26 class and 25 spec points)')
          : ', no talent catalog (extract the client to add talents)') +
        (buffCount ? `, ${buffCount} stances and buffs` : ''),
    )
  } else {
    log('No class data in this database build: the planner has no classes. Rebuild with npm run update -- --rebuild.')
  }
  archive.close()

  // The package's row counts and columns only hold before SQL updates are applied.
  const expected = packageOnly ? baseline.tables.item_template : undefined
  if (expected && expected.content.rows !== rows) {
    throw new Error(`item_template: parsed ${rows} rows, baseline says ${expected.content.rows}`)
  }
  if (expected && JSON.stringify(expected.columns) !== JSON.stringify(columns)) {
    throw new Error('item_template: columns differ from the baseline')
  }

  items.sort((a, b) => a.id - b.id)
  const tables = client
    ? enrichItems(items, client, randomGroups)
    : { spells: {}, enchantments: {}, randomEnchants: {}, randomSuffixes: {}, itemSets: {} }
  // Set bonuses: what of each is item stats at the level cap, for the planner to count.
  if (client) {
    let counted = 0
    for (const set of Object.values(tables.itemSets)) {
      for (const bonus of set.bonuses) {
        const got = equipSpellStats(client, bonus.spell, level)
        if (Object.keys(got.stats).length) bonus.stats = got.stats
        if (got.armor) bonus.armor = got.armor
        if (got.resistances) bonus.resistances = got.resistances
        if (got.partial || !got.counted) bonus.partial = true
        if (got.counted) counted++
      }
    }
    log(`Set bonuses: ${counted} give stats the planner counts`)
  }

  // Enchants: those with a source open in this phase, at the level cap's values.
  // An enchant an item applies (an armor kit, an arcanum, a signet) comes from wherever that item
  // does: its recipe, vendor or quest, with the item's price.
  const fromItem = (s: RawSource): RawSource[] => {
    if (s.type !== 'crafted' || !s.name?.startsWith('Use: ') || s.id === undefined) return [s]
    const own = (rawSources.get(s.id) ?? []).filter((o) => sourcePhase(o) <= config.currentPhase)
    const money = refs.get(s.id)?.[3] ?? 0
    return own.length ? own.map((o) => (o.type === 'vendor' && money > 0 ? { ...o, cost: { money, ...o.cost } } : o)) : [s]
  }
  // An enchant's quest that sells it (charging gold, or for a reputation rank: a libram, the
  // Zandalar signets) costs what it asks for. A story quest's turn-ins (a toolbox, a book's
  // chapters) aren't a price: item classes can't tell them apart (Black Diamond is a quest item).
  const withQuestCost = (s: RawSource): RawSource => {
    const quest = s.type === 'quest' ? quests.get(s.id) : undefined
    if (!quest || s.given || !(quest.cost?.money || quest.reputation)) return s
    return { ...s, ...(quest.cost && { cost: quest.cost }), ...(quest.reputation && { reputation: quest.reputation }) }
  }
  const enchants: Enchant[] = []
  /** SpellItemEnchantment effect types that name a spell: combat proc, equip, use. */
  const ENCHANT_SPELL_TYPES = new Set([1, 3, 7])
  for (const spell of enchantSpells) {
    if (!enchantsGear(spell)) continue
    const raw = rawSources.get(-spell.spell) ?? []
    const available = raw.filter((s) => sourcePhase(s) <= config.currentPhase)
    if (!available.length || !client) continue
    const info = client.enchantmentEffects(spell.enchantment)
    const effects = enchantEffects(client, spell.enchantment, level, enchantProcs?.get(spell.enchantment))
    if (!info || !effects) continue
    const requiredLevel = info.requiredLevel
    const levelGate = levelPhase(requiredLevel)
    if (levelGate > config.currentPhase) continue
    const profession = config.crafting?.skills[String(info.requiredSkill)]
    const icon = client.spellIcon(spell.spell)
    const description = client.spellText(spell.spell)
    for (const id of effects.spells ?? []) tables.spells[id] ??= client.spellText(id)
    // An enchant only an item applies goes by the item's name (Light Armor Kit, not "Armor (Light)").
    const users = new Set(available.map((s) => (s.type === 'crafted' && s.name?.startsWith('Use: ') ? s.name.slice(5) : '')))
    const user = users.size === 1 ? [...users][0] : undefined
    const userIds = new Set(available.filter((s) => s.type === 'crafted' && s.name?.startsWith('Use: ')).map((s) => s.id))
    const userId = userIds.size === 1 ? [...userIds][0] : undefined
    enchants.push({
      id: spell.spell,
      enchantment: spell.enchantment,
      name: user || (client.spellName(spell.spell) ?? info.name),
      ...(icon && { icon }),
      text: enchantShownText(
        info.name,
        info.effects.filter((e) => e.type === ENCHANT_TYPE_EQUIP_SPELL && e.arg).map((e) => client.spellName(e.arg)),
      ),
      ...(description && description !== info.name && { description }),
      ...(userId !== undefined && { item: userId }),
      ...enchantTarget(spell),
      ...effects,
      ...(profession && info.requiredSkillRank > 0 && { requiredSkill: { profession, rank: info.requiredSkillRank } }),
      ...(requiredLevel > 0 && { requiredLevel }),
      sources: collapseSources(
        available.flatMap(fromItem).map(withQuestCost).map((s) => ({ ...s, maps: s.maps.filter((m) => phaseOf(m) <= config.currentPhase) })),
      ),
      phase: Math.max(levelGate, Math.min(...available.map((s) => sourcePhase(s)))),
    })
  }
  enchants.sort((a, b) => a.id - b.id)
  log(`Enchants: ${enchants.length} of ${enchantSpells.length} enchant spells can be had`)

  // Consumables: flasks, elixirs, food and weapon oils with a source open in this phase.
  const consumables: Consumable[] = []
  if (client && !spellGroups.size) log('Consumables: no spell_group table in the world data; rebuild it to list them')
  for (const row of client && spellGroups.size ? consumableRows : []) {
    const found = consumableEffects(client!, spellGroups, row, level)
    if (!found) continue
    const id = Number(row.entry)
    const requiredLevel = Number(row.RequiredLevel) || 0
    const levelGate = levelPhase(requiredLevel)
    if (levelGate > config.currentPhase) continue
    const available = (rawSources.get(id) ?? []).filter((s) => sourcePhase(s) <= config.currentPhase)
    if (!available.length) continue
    const money = Number(row.BuyPrice)
    const priced = available.map((s) => ({
      ...s,
      ...(s.type === 'vendor' && money > 0 && { cost: { money, ...s.cost } }),
      maps: s.maps.filter((m) => phaseOf(m) <= config.currentPhase),
    }))
    const icon = client!.itemIcon(Number(row.displayid))
    const classMask = Number(row.AllowableClass)
    const enchantmentName = found.enchantment !== undefined ? client!.enchantment(found.enchantment)?.text : undefined
    // A coating's chance on hit (a poison's damage), listed with its rate as an enchant's is.
    const coating = found.enchantment !== undefined ? enchantEffects(client!, found.enchantment, level, enchantProcs?.get(found.enchantment)) : undefined
    for (const spell of Object.keys(coating?.procs ?? {}).map(Number)) tables.spells[spell] ??= client!.spellText(spell)
    consumables.push({
      id,
      name: String(row.name),
      quality: Number(row.Quality),
      ...(icon && { icon }),
      kind: found.kind,
      text: client!.spellText(Number(row.spellid_1)) || client!.spellText(found.spell),
      effects: found.effects,
      ...(found.weapons !== undefined && { weapons: found.weapons }),
      ...(found.kind !== 'weapon' && { buff: found.spell }),
      ...(found.enchantment !== undefined && { enchantment: found.enchantment }),
      ...(enchantmentName && { enchantmentName }),
      ...(coating?.procs && { procs: coating.procs }),
      ...(classMask > 0 && { classMask }),
      ...(requiredLevel > 0 && { requiredLevel }),
      sources: collapseSources(priced.map(withQuestCost)),
      phase: Math.max(levelGate, Math.min(...available.map((s) => sourcePhase(s)))),
    })
  }
  consumables.sort((a, b) => a.id - b.id)
  log(`Consumables: ${consumables.length} flasks, elixirs, food and weapon oils can be had`)

  // How the auras among the spells proc: equip spells, set bonuses, enchantments' spells.
  const procs: NonNullable<ItemDataFile['procs']> = {}
  for (const id of client ? Object.keys(tables.spells).map(Number) : []) {
    const info = client!.spellProcInfo(id)
    if (!info) continue
    const proc = auraProc(
      info,
      client!.spellEffects(id).map((e) => e.aura),
      spellProcs?.get(id),
    )
    if (proc) procs[id] = proc
  }
  if (client) {
    const onHit = items.reduce((n, i) => n + (i.spells?.filter((s) => s.proc).length ?? 0), 0)
    log(`Procs: ${onHit} item chance-on-hit spells, ${Object.keys(procs).length} proc auras`)
  }

  // Names for items the data refers to: set pieces, crafting materials, tokens in prices.
  // Each item's best next rank that is in this phase: the planner lists only the top of a chain.
  const byId = new Map(items.map((i) => [i.id, i]))
  let upgradable = 0
  for (const item of items) {
    const next = (upgrades.get(item.id) ?? [])
      .map((id) => byId.get(id))
      .filter((i) => i !== undefined)
      .sort((a, b) => b.itemLevel - a.itemLevel || b.quality - a.quality)[0]
    if (next) {
      item.upgradesTo = next.id
      upgradable++
    }
  }
  log(`Upgrades: ${upgradable} items upgrade into another available item`)

  const refIds = new Set<number>()
  for (const set of Object.values(tables.itemSets)) set.items.forEach((id) => refIds.add(id))
  for (const item of [...items, ...enchants, ...consumables]) {
    for (const s of item.sources) {
      // The item an enchant comes from (an armor kit, an arcanum).
      if (s.type === 'crafted' && s.name?.startsWith('Use: ') && s.id !== undefined) refIds.add(s.id)
      s.reagents?.forEach((r) => refIds.add(r.id))
      s.cost?.items?.forEach((i) => refIds.add(i.id))
      // An upgrade names the item it upgrades.
      if (s.type === 'upgrade' && s.id !== undefined) refIds.add(s.id)
    }
  }
  const itemRefs: ItemDataFile['itemRefs'] = {}
  for (const id of [...refIds].sort((a, b) => a - b)) {
    const ref = refs.get(id)
    if (!ref) continue
    const icon = client?.itemIcon(ref[2])
    itemRefs[id] = { name: ref[0], quality: ref[1], ...(icon && { icon }) }
  }
  const factions: ItemDataFile['factions'] = {}
  const reputations = [
    ...items.map((i) => i.reputation),
    ...[...enchants, ...consumables].flatMap((e) => e.sources.map((s) => s.reputation)),
  ]
  for (const reputation of reputations) {
    const id = reputation?.faction
    if (id === undefined || factions[id] !== undefined) continue
    const name = client?.factionName(id)
    if (name) factions[id] = name
  }
  log(
    `References: ${Object.keys(itemRefs).length} item names, ${Object.keys(factions).length} factions, ` +
      `${items.filter((i) => i.icon).length} item icons`,
  )
  if (client) {
    log(
      `Client data: ${Object.keys(tables.spells).length} spell texts, ${Object.keys(tables.itemSets).length} item sets, ` +
        `${Object.keys(tables.randomEnchants).length} random enchant groups`,
    )
  }
  // spells.json, for simulators: every spell the talents, racials, gear, enchants and consumables
  // lead to. Written only with the client's Spell.dbc.
  let spellFile: ReturnType<typeof buildSpellExport> | undefined
  if (client && !itemsOnly) {
    const start = new Set<number>(Object.keys(tables.spells).map(Number))
    for (const cls of characters.classes) for (const t of cls.talents ?? []) for (const r of t.ranks) start.add(r.spell)
    for (const id of racialSpells(client, characters.races.map((r) => r.id))) start.add(id)
    for (const item of items) for (const s of item.spells ?? []) start.add(s.id)
    for (const set of Object.values(tables.itemSets)) for (const b of set.bonuses) start.add(b.spell)
    const listed = new Set(enchants.map((e) => e.id))
    for (const spell of enchantSpells) {
      if (!listed.has(spell.spell)) continue
      start.add(spell.spell)
      for (const e of client.enchantmentEffects(spell.enchantment)?.effects ?? []) {
        if (ENCHANT_SPELL_TYPES.has(e.type) && e.arg) start.add(e.arg)
      }
    }
    const kept = new Set(consumables.map((c) => c.id))
    for (const row of consumableRows) {
      if (!kept.has(Number(row.entry))) continue
      for (let i = 1; i <= 5; i++) if (Number(row[`spellid_${i}`]) > 0) start.add(Number(row[`spellid_${i}`]))
    }
    for (const c of consumables) for (const spell of Object.keys(c.procs ?? {})) start.add(Number(spell))
    for (const id of classTableSpells(classTables, characters.level)) start.add(id)
    // Pets' family spells at the level cap: passives, scaling and abilities (Claw, Bite, Smack).
    if (client.petFamilySkillLines) {
      const abilities = client.skillLineAbilities()
      for (const id of petFamilySpells(client.petFamilySkillLines, abilities, (id) => client.exportSpell(id), characters.level)) start.add(id)
    } else {
      log('No CreatureFamily.dbc in the client data: spells.json leaves out the pets\' family spells. Re-run npm run update -- --client.')
    }
    // Spells the server's C++ scripts cast, which no table or Spell.dbc field leads to.
    const scripted = scriptRefs
    for (const r of scripted) start.add(r.spellId)
    spellFile = buildSpellExport(
      start,
      (id) => client.exportSpell(id),
      spellServer,
      '',
      classTables,
      scripted,
      client.spellAffects,
    )
    if (!classTables.classSpells || !classTables.progression || !classTables.resources) {
      log('Some of the class tables in src/server/coa are missing from the server checkout: spells.json leaves them out. Re-run npm run data:fetch.')
    }
    log(
      `Spells: ${Object.keys(spellFile.spells).length} spells for simulators from ${start.size} starting spells` +
        (spellServer.bonus ? '' : ' (no spell_bonus_data in the world data: rebuild it to add the server tables)'),
    )
  }

  const maps = config.maps.filter((m) => m.phase <= config.currentPhase)
  const preview = next &&
    buildPreview(
      { maps, items, ...tables, ...(client && { procs }), itemRefs, factions, enchants, consumables },
      next,
      next.phase,
      config.phases.find((p) => p.phase === next.phase)?.name ?? `Phase ${next.phase}`,
    )
  if (preview) {
    log(
      `Preview of phase ${preview.phase} (${preview.name}): ${preview.items.length} items, ${preview.enchants.length} enchants, ` +
        `${preview.consumables.length} consumables, ${Object.keys(preview.upgrades).length} new upgrades of live items`,
    )
  }
  const dataVersion = createHash('sha256')
    .update(JSON.stringify({ SCHEMA_VERSION, phase: config.currentPhase, maps, items, tables, procs, itemRefs, factions, characters, enchants, consumables }))
    .update(spellFile ? JSON.stringify({ spells: spellFile.spells, server: spellFile.server }) : '')
    .update(auraFile ? JSON.stringify({ groups: auraFile.groups, auras: auraFile.auras, clashes: auraFile.clashes }) : '')
    .update(preview ? JSON.stringify({ preview }) : '')
    .digest('hex')
    .slice(0, 16)
  const serverTag = serverCommit && liveTagAt(args.server!, serverCommit)
  const release = releaseFor(serverTag, dataVersion, previousManifest(args.out!))
  if (release) log(`Release ${release}`)
  else log(`No release number: the server build (${serverCommit?.slice(0, 7) ?? 'the package alone'}) isn't a live-* tag.`)
  if (spellFile) {
    spellFile.dataVersion = dataVersion
    if (release) spellFile.release = release
  }
  if (auraFile) {
    auraFile.dataVersion = dataVersion
    if (release) auraFile.release = release
  }

  const file: ItemDataFile = {
    schemaVersion: SCHEMA_VERSION,
    dataVersion,
    ...(release && { release }),
    source: {
      archive: baseline.archive,
      sha256: baseline.sha256,
      sourceRevision: baseline.sourceRevision,
      ...(serverCommit && { serverCommit }),
      ...(serverTag && { serverTag }),
      updatesApplied: !packageOnly,
    },
    phase: config.currentPhase,
    maps,
    items,
    ...tables,
    ...(client && { procs }),
    itemRefs,
    factions,
    characters,
    enchants,
    consumables,
  }

  mkdirSync(args.out!, { recursive: true })
  const itemsJson = JSON.stringify(file)
  writeFileSync(join(args.out!, 'items.json'), itemsJson)
  if (itemsOnly) return
  const previewPath = join(args.out!, 'preview.json')
  const previewFile: PreviewDataFile | undefined = preview && {
    schemaVersion: SCHEMA_VERSION,
    dataVersion,
    ...(release && { release }),
    ...preview,
  }
  if (previewFile) writeFileSync(previewPath, JSON.stringify(previewFile))
  else rmSync(previewPath, { force: true })
  const spellsJson = spellFile && JSON.stringify(spellFile)
  if (spellsJson) writeFileSync(join(args.out!, 'spells.json'), spellsJson)
  const aurasJson = auraFile && JSON.stringify(auraFile)
  if (aurasJson) writeFileSync(join(args.out!, 'auras.json'), aurasJson)
  writeFileSync(
    join(args.out!, 'manifest.json'),
    JSON.stringify(
      {
        schemaVersion: SCHEMA_VERSION,
        dataVersion,
        ...(release && { release }),
        phase: config.currentPhase,
        source: file.source,
        files: { items: 'items.json', ...(spellsJson && { spells: 'spells.json' }), ...(aurasJson && { auras: 'auras.json' }), ...(preview && { preview: 'preview.json' }) },
        counts: { items: items.length, enchants: enchants.length, consumables: consumables.length },
      },
      null,
      2,
    ) + '\n',
  )

  // Crafts held back because a material or recipe has no known source anywhere: which ones, and how
  // many crafts each blocks, itself or through what's made from it. Worth a look when it changes.
  const blocked = blockedCrafts(rawSources)
  const gearIds = new Set(refs.keys())
  const blockedReport = [...blocked]
    .map(([material, crafted]) => ({
      material: `${material} ${refs.get(material)?.[0] ?? ''}`.trim(),
      crafts: crafted.size,
      examples: [...crafted].filter((i) => gearIds.has(i)).slice(0, 5).map((i) => `${i} ${refs.get(i)?.[0] ?? ''}`),
    }))
    .sort((a, b) => b.crafts - a.crafts)
  writeFileSync('reports/blocked-crafts.json', JSON.stringify(blockedReport, null, 2) + '\n')
  log(
    `${blockedReport.length} materials and recipes have no source, holding back crafts; see reports/blocked-crafts.json` +
      (blockedReport.length ? ` (most: ${blockedReport.slice(0, 3).map((b) => `${b.material} x${b.crafts}`).join(', ')})` : ''),
  )

  // Sources the data can't place (vendor lists opened by scripts, unspawned creatures), with the
  // items that are missing because of them. Pin them in config/content.json sourcePhases.
  const report = [...unplaced]
    .map(([source, { name, items }]) => ({
      source,
      name,
      gearItems: items.length,
      itemLevels: [Math.min(...items.map((i) => i.itemLevel)), Math.max(...items.map((i) => i.itemLevel))],
      examples: items.slice(0, 5).map((i) => `${i.id} ${i.name}`),
    }))
    .sort((a, b) => b.gearItems - a.gearItems)
  mkdirSync('reports', { recursive: true })
  writeFileSync('reports/unplaced-sources.json', JSON.stringify(report, null, 2) + '\n')
  log(`${report.length} sources could not be placed; see reports/unplaced-sources.json`)

  // The game's own stat tooltip texts, to word the planner's tooltips like the game's.
  const uiFile = join(args.dbc!, 'client-ui.json')
  const ui = existsSync(uiFile)
    ? (JSON.parse(readFileSync(uiFile, 'utf8')) as { tooltipStrings?: Record<string, string>; tooltipSnippets?: string[] })
    : {}
  if (ui.tooltipStrings) {
    const lines = [
      '# The game\'s stat tooltip texts',
      '',
      'From the client\'s interface files, by the data update. The planner words its tooltips like these.',
      '',
      '## Global strings',
      '',
      ...Object.entries(ui.tooltipStrings)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([name, text]) => `- \`${name}\`: ${text.replace(/\n/g, ' ⏎ ')}`),
      '',
      '## Other lines about hit and caps',
      '',
      ...(ui.tooltipSnippets ?? []).map((s) => `- ${s}`),
      '',
    ]
    writeFileSync('reports/client-tooltips.md', lines.join('\n'))
    log(`${Object.keys(ui.tooltipStrings).length} tooltip texts from the client; see reports/client-tooltips.md`)
  }

  // The talents that count only some of the time, to check by hand.
  if (characters.classes.some((c) => c.talents?.length)) {
    writeFileSync('reports/talent-conditionals.md', talentConditionalsReport(characters.classes))
    log('Conditional talents listed in reports/talent-conditionals.md')
  }

  // Native item scaling: the gear that a level 60 looter gets above its stored item level.
  const itemStatFile = join(args.dbc!, 'ItemStat.dbc')
  if (existsSync(itemStatFile)) {
    const ladders = readLadders(DbcFile.read(itemStatFile), new Set(items.map((i) => i.id)))
    writeFileSync('reports/item-scaling.md', itemScalingReport(items, ladders))
    log(`${ladders.size} items in the data have scaling ladders; see reports/item-scaling.md`)
  }

  if (unknownStats.length) {
    log(`Skipped stat types the server does not define (item:type): ${unknownStats.join(', ')}`)
  }
  log(`Wrote ${items.length} items (${(itemsJson.length / 1e6).toFixed(1)} MB), version ${dataVersion}`)
  if (spellsJson) log(`Wrote ${Object.keys(spellFile!.spells).length} spells (${(spellsJson.length / 1e6).toFixed(1)} MB)`)
  if (aurasJson) log(`Wrote ${auraFile!.auras.length} auras (${(aurasJson.length / 1e6).toFixed(1)} MB)`)
  log(
    `Gear rows: ${counts.gear}. Skipped: ${counts.belowQuality} below quality ${config.minQuality}, ` +
      `${counts.overLevelCap} over the level or item level cap or PvP, ` +
      `${counts.noSource} with no source, ${counts.unplacedOnly} with only unplaced sources, ` +
      `${counts.laterPhase} from a later phase.`,
  )
}

main().catch((err: unknown) => {
  console.error(err instanceof Error ? err.message : err)
  process.exit(1)
})
