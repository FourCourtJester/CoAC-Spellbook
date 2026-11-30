/**
 * Extracts the client DBC files the pipeline uses from a CoA client's MPQ archives into data/dbc,
 * taking each from the highest-priority archive (the copy the game itself uses), then checks them.
 *
 *   npm run data:dbc -- --client "/mnt/c/Games/Conquest of Azeroth"
 *   npm run data:dbc -- --client "C:\Games\Conquest of Azeroth"     (converted to /mnt/c/... in WSL)
 *
 * The game must be closed: the client locks its archives while running.
 */
import { parseArgs } from 'node:util'
import { checkDbcFolder } from './dbc/check.ts'
import { extractDbcFromClient } from './dbc/extractFromClient.ts'
import { DBC_FILES } from './dbc/files.ts'

const { values: args } = parseArgs({
  options: {
    client: { type: 'string' },
    out: { type: 'string', default: 'data/dbc' },
  },
})

/** Turns "C:\Games\CoA" into "/mnt/c/Games/CoA" when running under WSL or Linux. */
function toLocalPath(path: string): string {
  const m = /^([A-Za-z]):[\\/](.*)$/.exec(path)
  if (!m || process.platform === 'win32') return path
  return `/mnt/${m[1]!.toLowerCase()}/${m[2]!.replace(/\\/g, '/')}`
}

async function main() {
  if (!args.client) {
    throw new Error('Pass the client folder: npm run data:dbc -- --client "/mnt/c/path/to/client"')
  }
  const client = toLocalPath(args.client)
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
