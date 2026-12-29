/**
 * Extracts the icons the item data and the spell export use from a CoAC client's MPQ archives
 * into icons/, as PNGs, with the group finder's role icons (role_<role>.png), and the talent
 * trees' backgrounds into talent-backgrounds/.
 * Run it after the item extraction, which decides which icons are needed.
 *
 *   npm run data:icons -- --client "C:\Conquest of Azeroth\ConquestOfAzerothGame"
 *
 * Each icon comes from the highest-priority archive that has it, so CoAC's own icons and any it
 * replaced are the ones the game shows. The game must be closed.
 */
import './dbc/production.ts'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { parseArgs } from 'node:util'
import type { ItemDataFile, PreviewDataFile } from '../schema/schema.ts'
import type { SpellDataFile } from '../schema/spellSchema.ts'
import { openClient } from './dbc/clientArchives.ts'
import { looksUnquoted, toLocalPath } from './dbc/paths.ts'
import { iconNames, writeIcons } from './icons/extractIcons.ts'
import { decodeBlp } from './icons/blp.ts'
import { encodePng } from './icons/png.ts'
import { roleIconFile, roleIconReport, ROLES, writeRoleIcons } from './icons/roleIcons.ts'
import { backgroundReport, writeTreeBackgrounds } from './icons/treeBackgrounds.ts'

const { values: args, positionals } = parseArgs({
  options: {
    client: { type: 'string' },
    data: { type: 'string', default: 'data/items.json' },
    spells: { type: 'string', default: 'data/spells.json' },
    preview: { type: 'string', default: 'data/preview.json' },
    out: { type: 'string', default: 'icons' },
    backgrounds: { type: 'string', default: 'talent-backgrounds' },
    // Saves every texture named for a role to reports/role-textures, to choose role icons from.
    'dump-role-textures': { type: 'boolean', default: false },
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
  // A coming phase's items need their icons too.
  const preview = existsSync(args.preview!) ? (JSON.parse(readFileSync(args.preview!, 'utf8')) as PreviewDataFile) : undefined
  const names = iconNames(file, spells, preview)
  console.log(`Extracting ${names.length} icons into ${args.out}`)

  const client = await openClient(toLocalPath(given))
  try {
    const source = { search: (mask: string) => client.search(mask), read: (inner: string) => client.read(inner)?.data }
    const result = writeIcons(names, source.read, args.out!, ROLES.map(roleIconFile))
    console.log(
      `${result.written} written, ${result.unchanged} unchanged, ${result.unused} kept that the data no longer uses`,
    )
    if (result.missing.length) {
      console.log(`Not in any archive (the site shows a question mark): ${result.missing.join(', ')}`)
    }
    for (const f of result.failed) console.log(`Could not decode ${f.name}: ${f.error}`)

    const roleOverridesFile = 'config/role-icons.json'
    const roleOverrides = existsSync(roleOverridesFile) ? (JSON.parse(readFileSync(roleOverridesFile, 'utf8')) as Record<string, string>) : {}
    const roles = writeRoleIcons(source, args.out!, roleOverrides)
    writeFileSync('reports/role-icons.md', roleIconReport(roles))
    if (args['dump-role-textures']) {
      mkdirSync('reports/role-textures', { recursive: true })
      for (const path of roles.candidates) {
        const data = source.read(path)
        if (!data) continue
        try {
          const img = decodeBlp(data)
          const name = path.replace(/^Interface\\/i, '').replace(/\.blp$/i, '').replace(/\\/g, '_')
          writeFileSync(`reports/role-textures/${name}.png`, encodePng(img))
          console.log(`Saved ${path} (${img.width}×${img.height})`)
        } catch (err) {
          console.log(`Could not decode ${path}: ${err instanceof Error ? err.message : err}`)
        }
      }
    }
    console.log(
      `Role icons: ${roles.picked.map((p) => `${p.role} ${p.size ? `from ${p.source}` : `not written (${p.error})`}`).join('; ')}; see reports/role-icons.md`,
    )

    const overridesFile = 'config/talent-backgrounds.json'
    const overrides = existsSync(overridesFile) ? (JSON.parse(readFileSync(overridesFile, 'utf8')) as Record<string, string>) : {}
    const trees = writeTreeBackgrounds(file, source, args.backgrounds!, overrides)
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
