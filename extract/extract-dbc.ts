/**
 * Extracts the client DBC files the pipeline uses from a CoAC client's MPQ archives into data/dbc,
 * taking each from the highest-priority archive (the copy the game itself uses), then checks them.
 *
 *   npm run data:dbc -- --client "C:\Conquest of Azeroth\ConquestOfAzerothGame"
 *   npm run data:dbc -- --client "/mnt/c/Conquest of Azeroth/ConquestOfAzerothGame"
 *
 * Windows paths are converted to their /mnt/<drive>/ form under WSL.
 *
 * The game must be closed: the client locks its archives while running.
 */
import './dbc/production.ts'
import { parseArgs } from 'node:util'
import { checkDbcFolder } from './dbc/check.ts'
import { extractDbcFromClient } from './dbc/extractFromClient.ts'
import { DBC_FILES } from './dbc/files.ts'
import { looksUnquoted, toLocalPath } from './dbc/paths.ts'

const { values: args, positionals } = parseArgs({
  options: {
    client: { type: 'string' },
    out: { type: 'string', default: 'data/dbc' },
  },
  // An unquoted path with spaces arrives in pieces; they are rejoined below.
  allowPositionals: true,
})

async function main() {
  if (!args.client) {
    throw new Error('Pass the client folder: npm run data:dbc -- --client "C:\\path\\to\\client"')
  }
  const given = [args.client, ...positionals].join(' ')
  if (looksUnquoted(given)) {
    throw new Error(
      `The path arrived as "${given}": the shell removed its backslashes. Put the path in quotes:\n` +
        '  npm run data:dbc -- --client "C:\\Conquest of Azeroth\\ConquestOfAzerothGame"',
    )
  }
  const client = toLocalPath(given)
  console.log(`Reading archives in ${client}`)
  const result = await extractDbcFromClient(
    client,
    args.out!,
    DBC_FILES.map((f) => f.name),
  )

  console.log(`\nLoad order (${result.locale ?? 'no locale folder'}), lowest priority first:`)
  for (const a of result.archives) console.log(`  ${a}`)
  if (result.unrecognised.length) {
    console.log(`Not used (not part of the client's load order): ${result.unrecognised.join(', ')}`)
  }
  if (result.alsoIn.length) {
    console.log('\nWARNING: archives outside the load order also contain these files. If the CoAC client loads')
    console.log('them after the archives above, their copies would win instead:')
    for (const { archive, files } of result.alsoIn) console.log(`  ${archive}: ${files.join(', ')}`)
  }

  const colors = Object.keys(result.ui.classColors).length
  const icons = Object.keys(result.ui.classIcons).length
  console.log(`\nClass colours: ${colors} found${colors ? '' : ' (classes will use a neutral colour)'}; class icons: ${icons} found`)

  console.log('\nExtracted:')
  for (const f of result.files) {
    console.log(`  ${`${f.name}.dbc`.padEnd(36)} ${f.archive ? `from ${f.archive}` : 'not found in any archive'}`)
  }
  console.log('')
  const ok = checkDbcFolder(args.out!)
  process.exit(ok ? 0 : 1)
}

main().catch((err: unknown) => {
  console.error(err instanceof Error ? err.message : err)
  process.exit(1)
})
