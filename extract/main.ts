/**
 * Extracts item data from a CoA world-database archive into public/data.
 *
 *   npm run data:extract -- [--archive data/coa-world-XXXX.zip] [--phase N]
 *                           [--config config/content.json] [--out public/data]
 *
 * By default it reads data/baseline.json (written by `npm run data:fetch`) to find the archive,
 * and verifies the archive's checksum against it.
 */
import { createHash } from 'node:crypto'
import { createReadStream, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { parseArgs } from 'node:util'
import { SCHEMA_VERSION, type Item, type ItemDataFile } from '../../src/data/schema.ts'
import { levelPhaseLookup, loadContentConfig, mapPhaseLookup } from './config.ts'
import { DumpArchive } from './dumpArchive.ts'
import { isGear, toItem } from './items.ts'
import { collapseSources, collectSources, sourcePhase } from './sources.ts'

interface Baseline {
  archive: string
  sha256: string
  sourceRevision: string
  tables: Record<string, { columns: string[]; content: { rows: number } }>
}

const { values: args } = parseArgs({
  options: {
    archive: { type: 'string' },
    baseline: { type: 'string', default: 'data/baseline.json' },
    config: { type: 'string', default: 'config/content.json' },
    phase: { type: 'string' },
    out: { type: 'string', default: 'public/data' },
    'skip-checksum': { type: 'boolean', default: false },
  },
})

const log = (msg: string) => console.log(`[extract] ${msg}`)

async function sha256File(path: string): Promise<string> {
  const hash = createHash('sha256')
  for await (const chunk of createReadStream(path)) hash.update(chunk as Buffer)
  return hash.digest('hex')
}

async function main() {
  const baseline = JSON.parse(readFileSync(args.baseline!, 'utf8')) as Baseline
  const archivePath = args.archive ?? join('data', baseline.archive)
  const config = loadContentConfig(args.config!)
  if (args.phase !== undefined) config.currentPhase = Number(args.phase)
  const phaseOf = mapPhaseLookup(config)
  const levelPhase = levelPhaseLookup(config)

  if (!args['skip-checksum']) {
    log(`Verifying ${archivePath}`)
    const actual = await sha256File(archivePath)
    if (actual !== baseline.sha256) {
      throw new Error(
        `Archive checksum ${actual} does not match baseline ${baseline.sha256}. ` +
          'Re-run npm run data:fetch, or pass --skip-checksum.',
      )
    }
  }

  const archive = await DumpArchive.open(archivePath)
  const rawSources = await collectSources(archive, log)

  log(`Reading items (content phase <= ${config.currentPhase})`)
  const include = new Set(config.includeItems)
  const exclude = new Set(config.excludeItems)
  const items: Item[] = []
  const report = { gear: 0, noSource: 0, unplacedOnly: 0, laterPhase: 0, belowQuality: 0, overLevelCap: 0 }

  const { rows, columns } = await archive.readTable('item_template', (row) => {
    if (!isGear(row)) return
    report.gear++
    const id = Number(row.entry)
    if (exclude.has(id)) return
    if (Number(row.Quality) < config.minQuality && !include.has(id)) {
      report.belowQuality++
      return
    }

    const minPhase = levelPhase(Number(row.RequiredLevel))
    if (minPhase > config.currentPhase && !include.has(id)) {
      report.overLevelCap++
      return
    }

    const raw = rawSources.get(id) ?? []
    const available = raw.filter((s) => {
      const phase = sourcePhase(s, phaseOf)
      if (phase === Infinity) return config.unplacedSources === 'include'
      return phase <= config.currentPhase
    })

    if (available.length === 0 && !include.has(id)) {
      if (raw.length === 0) report.noSource++
      else if (raw.every((s) => s.maps.length === 0)) report.unplacedOnly++
      else report.laterPhase++
      return
    }

    // Only list maps that are open in this phase.
    const open = available.map((s) => ({
      ...s,
      maps: s.maps.filter((m) => phaseOf(m) <= config.currentPhase),
    }))
    const phases = available.map((s) => sourcePhase(s, phaseOf)).filter((p) => p !== Infinity)
    items.push({
      ...toItem(row),
      sources: collapseSources(open),
      phase: Math.max(minPhase === Infinity ? 1 : minPhase, phases.length ? Math.min(...phases) : 1),
    })
  })
  archive.close()

  const expected = baseline.tables.item_template
  if (expected && expected.content.rows !== rows) {
    throw new Error(`item_template: parsed ${rows} rows, baseline says ${expected.content.rows}`)
  }
  if (expected && JSON.stringify(expected.columns) !== JSON.stringify(columns)) {
    throw new Error('item_template: columns differ from the baseline')
  }

  items.sort((a, b) => a.id - b.id)
  const maps = config.maps.filter((m) => m.phase <= config.currentPhase)
  const dataVersion = createHash('sha256')
    .update(JSON.stringify({ SCHEMA_VERSION, phase: config.currentPhase, maps, items }))
    .digest('hex')
    .slice(0, 16)

  const file: ItemDataFile = {
    schemaVersion: SCHEMA_VERSION,
    dataVersion,
    source: {
      archive: baseline.archive,
      sha256: baseline.sha256,
      sourceRevision: baseline.sourceRevision,
    },
    phase: config.currentPhase,
    maps,
    items,
  }

  mkdirSync(args.out!, { recursive: true })
  const itemsJson = JSON.stringify(file)
  writeFileSync(join(args.out!, 'items.json'), itemsJson)
  writeFileSync(
    join(args.out!, 'manifest.json'),
    JSON.stringify(
      {
        schemaVersion: SCHEMA_VERSION,
        dataVersion,
        phase: config.currentPhase,
        source: file.source,
        files: { items: 'items.json' },
        counts: { items: items.length },
      },
      null,
      2,
    ) + '\n',
  )

  log(`Wrote ${items.length} items (${(itemsJson.length / 1e6).toFixed(1)} MB), version ${dataVersion}`)
  log(
    `Gear rows: ${report.gear}. Skipped: ${report.belowQuality} below quality ${config.minQuality}, ` +
      `${report.overLevelCap} over the level cap, ` +
      `${report.noSource} with no source, ${report.unplacedOnly} with only unplaced sources, ` +
      `${report.laterPhase} from a later phase.`,
  )
}

main().catch((err: unknown) => {
  console.error(err instanceof Error ? err.message : err)
  process.exit(1)
})
