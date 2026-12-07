/**
 * Extracts the icons the item data and the spell export use from a CoAC client's MPQ archives
 * into public/icons, as PNGs, and the talent trees' backgrounds into public/talent-backgrounds.
 * Run it after the item extraction, which decides which icons are needed.
 *
 *   npm run data:icons -- --client "C:\Conquest of Azeroth\ConquestOfAzerothGame"
 *
 * Each icon comes from the highest-priority archive that has it, so CoAC's own icons and any it
 * replaced are the ones the game shows. The game must be closed.
 */
import './dbc/production.ts'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { parseArgs } from 'node:util'
import type { ItemDataFile } from '../src/data/schema.ts'
import type { SpellDataFile } from '../src/data/spellSchema.ts'
import { openClient } from './dbc/clientArchives.ts'
import { looksUnquoted, toLocalPath } from './dbc/paths.ts'
import { iconNames, writeIcons } from './icons/extractIcons.ts'
import { backgroundReport, writeTreeBackgrounds } from './icons/treeBackgrounds.ts'

const { values: args, positionals } = parseArgs({
  options: {
    client: { type: 'string' },
    data: { type: 'string', default: 'public/data/items.json' },
    spells: { type: 'string', default: 'public/data/spells.json' },
    out: { type: 'string', default: 'public/icons' },
    backgrounds: { type: 'string', default: 'public/talent-backgrounds' },
  },
  allowPositionals: true,
})

async function main() {
  if (!args.client) {
    throw new Error('Pass the client folder: npm run data:icons -- --client "C:\\path\\to\\client"')
  }
  const given = [args.client, ...positionals].join(' ')
  if (looksUnquoted(given)) {
    throw new Error(`The path arrived as "${given}": the shell removed its backslashes. Put the path in quotes.`)
  }
  const file = JSON.parse(readFileSync(args.data!, 'utf8')) as ItemDataFile
  // The spell export is written only with the client's DBC files; without it, its icons are left out.
  const spells = existsSync(args.spells!) ? (JSON.parse(readFileSync(args.spells!, 'utf8')) as SpellDataFile) : undefined
  const names = iconNames(file, spells)
  console.log(`Extracting ${names.length} icons into ${args.out}`)

  const client = await openClient(toLocalPath(given))
  try {
    const result = writeIcons(names, (inner) => client.read(inner)?.data, args.out!)
    console.log(
      `${result.written} written, ${result.unchanged} unchanged, ${result.removed} removed (no longer used)`,
    )
    if (result.missing.length) {
      console.log(`Not in any archive (the site shows a question mark): ${result.missing.join(', ')}`)
    }
    for (const f of result.failed) console.log(`Could not decode ${f.name}: ${f.error}`)

    const overridesFile = 'config/talent-backgrounds.json'
    const overrides = existsSync(overridesFile) ? (JSON.parse(readFileSync(overridesFile, 'utf8')) as Record<string, string>) : {}
    const trees = writeTreeBackgrounds(
      file,
      { search: (mask) => client.search(mask), read: (inner) => client.read(inner)?.data },
      args.backgrounds!,
      overrides,
    )
    writeFileSync('reports/talent-backgrounds.md', backgroundReport(trees))
    const found = trees.picked.filter((p) => p.source).length
    console.log(
      `Talent tree backgrounds: ${found} of ${trees.picked.length} found (${trees.written} written, ${trees.unchanged} unchanged, ${trees.removed} removed); see reports/talent-backgrounds.md`,
    )
  } finally {
    client.close()
  }
}

main().catch((err: unknown) => {
  console.error(err instanceof Error ? err.message : err)
  process.exit(1)
})
