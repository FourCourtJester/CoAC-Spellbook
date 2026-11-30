/**
 * Builds the CoA world database the way the server does, then dumps the tables the extractor needs.
 *
 *   npm run data:build-db [-- --database coa_bis_world] [--mysql "mysql"] [--defaults-file my.cnf]
 *
 * Steps:
 *  1. Recreate the database and import every table of the world package (data/server/data/coa-world).
 *  2. Apply the SQL updates the package does not cover, in the server updater's order
 *     (src/server/database/Updater/UpdateFetcher.cpp):
 *       - directories come from the `updates_include` table, plus every module's
 *         data/sql/<dir containing "world">, searched recursively;
 *       - files are ordered by file name across all directories;
 *       - RELEASED and ARCHIVED files go first, then PENDING, CUSTOM and MODULE files;
 *       - a file already in the `updates` ledger is skipped when its SHA-1 matches (ARCHIVED
 *         files are skipped by name alone, like the server's default ArchivedRedundancy = 0).
 *  3. Dump the extractor's tables with mysqldump into data/cache/world/<table>.sql.
 *
 * A failing update is logged to <out>/failed-updates.json and the build carries on; upstream has a
 * few updates that no longer apply cleanly. Pass --strict to stop at the first failure instead.
 *
 * `--mysql` is the client command. It can include a wrapper, for example
 * `--mysql "docker exec -i coa-bis-mysql mysql"` with `--mysqldump "docker exec -i coa-bis-mysql mysqldump"`.
 */
import { execFileSync, spawn } from 'node:child_process'
import { createHash } from 'node:crypto'
import { createWriteStream, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { pipeline } from 'node:stream/promises'
import { parseArgs } from 'node:util'
import yauzl from 'yauzl'

/** Tables the extractor reads. */
export const EXTRACT_TABLES = [
  'item_template',
  'creature_template',
  'creature',
  'creature_loot_template',
  'reference_loot_template',
  'gameobject_template',
  'gameobject',
  'gameobject_loot_template',
  'item_loot_template',
  'npc_vendor',
  'quest_template',
  'quest_template_addon',
  'creature_queststarter',
  'gameobject_queststarter',
  'item_set_names',
  'instance_template',
  'smart_scripts',
  'creature_summon_groups',
  'npc_trainer',
  'item_enchantment_template',
]

const { values: args } = parseArgs({
  options: {
    source: { type: 'string', default: 'data/server' },
    database: { type: 'string', default: 'coa_bis_world' },
    mysql: { type: 'string', default: 'mysql' },
    mysqldump: { type: 'string', default: 'mysqldump' },
    'defaults-file': { type: 'string' },
    out: { type: 'string', default: 'data/cache/world' },
    'skip-import': { type: 'boolean', default: false },
    strict: { type: 'boolean', default: false },
  },
})

const log = (msg: string) => console.log(`[build-db] ${msg}`)
const source = args.source!
const database = args.database!

function clientArgs(cmd: string, extra: string[]): [string, string[]] {
  const parts = cmd.split(/\s+/).filter(Boolean)
  const defaults = args['defaults-file'] ? [`--defaults-extra-file=${args['defaults-file']}`] : []
  return [parts[0]!, [...parts.slice(1), ...defaults, ...extra]]
}

/** Runs the mysql client with `input` on stdin (a string or a stream). Resolves with stdout. */
function mysql(input: string | NodeJS.ReadableStream, extra: string[] = [database]): Promise<string> {
  const [cmd, cmdArgs] = clientArgs(args.mysql!, ['--default-character-set=utf8mb4', ...extra])
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, cmdArgs, { stdio: ['pipe', 'pipe', 'pipe'] })
    let out = ''
    let err = ''
    child.stdout.on('data', (d: Buffer) => (out += d.toString()))
    child.stderr.on('data', (d: Buffer) => (err += d.toString()))
    child.on('error', reject)
    child.on('close', (code) => (code === 0 ? resolve(out) : reject(new Error(err.trim() || `exit ${code}`))))
    child.stdin.on('error', () => {}) // reported through the exit code
    if (typeof input === 'string') child.stdin.end(input)
    else input.pipe(child.stdin)
  })
}

async function query(sql: string): Promise<string[][]> {
  const out = await mysql(sql, ['--batch', '--skip-column-names', database])
  return out
    .split('\n')
    .filter(Boolean)
    .map((line) => line.split('\t'))
}

async function importPackage(): Promise<void> {
  const baselinePath = join(source, 'data/coa-world/baseline.json')
  const baseline = JSON.parse(readFileSync(baselinePath, 'utf8')) as { archive: string; tables: Record<string, unknown> }
  const zipPath = join(source, 'data/coa-world', baseline.archive)

  log(`Recreating database ${database}`)
  await mysql(
    `DROP DATABASE IF EXISTS \`${database}\`; CREATE DATABASE \`${database}\` DEFAULT CHARSET utf8mb4 COLLATE utf8mb4_unicode_ci;`,
    [],
  )

  log(`Importing ${baseline.archive}`)
  const zip = await new Promise<yauzl.ZipFile>((resolve, reject) =>
    yauzl.open(zipPath, { lazyEntries: true, autoClose: false }, (err, z) => (err ? reject(err) : resolve(z))),
  )
  // Import the migration ledger last, as the server does.
  const entries: yauzl.Entry[] = []
  await new Promise<void>((resolve, reject) => {
    zip.on('entry', (e: yauzl.Entry) => {
      if (e.fileName.endsWith('.sql')) entries.push(e)
      zip.readEntry()
    })
    zip.on('end', resolve)
    zip.on('error', reject)
    zip.readEntry()
  })
  const isLedger = (e: yauzl.Entry) => /(^|\/)(updates|updates_include)\.sql$/.test(e.fileName)
  entries.sort((a, b) => Number(isLedger(a)) - Number(isLedger(b)))

  let done = 0
  for (const entry of entries) {
    const stream = await new Promise<NodeJS.ReadableStream>((resolve, reject) =>
      zip.openReadStream(entry, (err, s) => (err ? reject(err) : resolve(s))),
    )
    const { PassThrough } = await import('node:stream')
    const input = new PassThrough()
    input.write('SET FOREIGN_KEY_CHECKS=0; SET UNIQUE_CHECKS=0; SET autocommit=0;\n')
    stream.pipe(input, { end: false })
    stream.on('end', () => input.end('\nCOMMIT;\n'))
    await mysql(input)
    if (++done % 50 === 0) log(`  ${done}/${entries.length} tables`)
  }
  zip.close()
  log(`Imported ${done} tables`)
}

interface UpdateFile {
  path: string
  name: string
  state: string
}

function listSqlFiles(dir: string, state: string, out: UpdateFile[], depth = 1): void {
  for (const name of readdirSync(dir).sort()) {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) {
      if (depth < 10) listSqlFiles(path, state, out, depth + 1)
    } else if (name.endsWith('.sql')) {
      out.push({ path, name, state })
    }
  }
}

async function collectUpdates(): Promise<UpdateFile[]> {
  const files: UpdateFile[] = []
  for (const [path, state] of await query('SELECT `path`, `state` FROM `updates_include`')) {
    const dir = path!.startsWith('$') ? join(source, path!.slice(1)) : path!
    if (existsSync(dir)) listSqlFiles(dir, state!, files)
    else log(`  include directory ${path} does not exist, skipped`)
  }
  const modulesDir = join(source, 'modules')
  if (existsSync(modulesDir)) {
    for (const mod of readdirSync(modulesDir).sort()) {
      const sqlDir = join(modulesDir, mod, 'data/sql')
      if (!existsSync(sqlDir)) continue
      for (const sub of readdirSync(sqlDir)) {
        if (sub.includes('world') && statSync(join(sqlDir, sub)).isDirectory()) {
          listSqlFiles(join(sqlDir, sub), 'MODULE', files)
        }
      }
    }
  }

  const seen = new Map<string, string>()
  for (const f of files) {
    const prev = seen.get(f.name)
    if (prev) throw new Error(`Duplicate update file name ${f.name}: ${prev} and ${f.path}`)
    seen.set(f.name, f.path)
  }
  const late = (s: string) => s === 'PENDING' || s === 'CUSTOM' || s === 'MODULE'
  const byName = (a: UpdateFile, b: UpdateFile) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0)
  return [
    ...files.filter((f) => !late(f.state)).sort(byName),
    ...files.filter((f) => late(f.state)).sort(byName),
  ]
}

async function applyUpdates(): Promise<void> {
  const ledger = new Map<string, { hash: string; state: string }>()
  for (const [name, hash, state] of await query('SELECT `name`, `hash`, `state` FROM `updates`')) {
    ledger.set(name!, { hash: hash!.toUpperCase(), state: state! })
  }

  const files = await collectUpdates()
  log(`Found ${files.length} update files, ${ledger.size} already in the ledger`)
  const failures: { name: string; error: string }[] = []
  let applied = 0
  for (const f of files) {
    const known = ledger.get(f.name)
    if (known && known.state === 'ARCHIVED' && f.state === 'ARCHIVED') continue
    const content = readFileSync(f.path)
    const hash = createHash('sha1').update(content).digest('hex').toUpperCase()
    if (known && known.hash === hash) continue
    try {
      // The world tables use utf8mb4_unicode_ci; MySQL 8 sessions default to utf8mb4_0900_ai_ci,
      // which makes comparisons against literal-derived columns fail.
      await mysql(`SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci;\n${content.toString('utf8')}`)
      await mysql(
        `REPLACE INTO \`updates\` (\`name\`, \`hash\`, \`state\`, \`speed\`) VALUES ('${f.name.replace(/'/g, "''")}', '${hash}', '${f.state}', 0);`,
      )
      applied++
      if (applied % 250 === 0) log(`  applied ${applied}`)
    } catch (err) {
      const error = err instanceof Error ? err.message : String(err)
      failures.push({ name: f.name, error })
      if (args.strict) {
        throw new Error(`Update ${f.path} failed: ${error}`)
      }
      log(`  FAILED ${f.name}: ${error.split('\n')[0]}`)
    }
  }
  log(`Applied ${applied} updates, ${failures.length} failed`)
  if (failures.length) {
    mkdirSync(args.out!, { recursive: true })
    writeFileSync(join(args.out!, 'failed-updates.json'), JSON.stringify(failures, null, 2) + '\n')
  }
}

function serverCommit(): string | undefined {
  try {
    return execFileSync('git', ['-C', source, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim()
  } catch {
    return undefined
  }
}

async function dumpTables(): Promise<void> {
  const out = args.out!
  mkdirSync(out, { recursive: true })
  for (const table of EXTRACT_TABLES) {
    const [cmd, cmdArgs] = clientArgs(args.mysqldump!, [
      '--default-character-set=utf8mb4',
      '--skip-comments',
      '--skip-add-locks',
      '--skip-disable-keys',
      '--no-tablespaces',
      '--skip-triggers',
      '--set-gtid-purged=OFF',
      '--column-statistics=0',
      database,
      table,
    ])
    const child = spawn(cmd, cmdArgs, { stdio: ['ignore', 'pipe', 'pipe'] })
    let err = ''
    child.stderr.on('data', (d: Buffer) => (err += d.toString()))
    const exit = new Promise<number | null>((resolve) => child.on('close', resolve))
    await pipeline(child.stdout, createWriteStream(join(out, `${table}.sql`)))
    const code = await exit
    if (code !== 0) throw new Error(`mysqldump ${table} failed: ${err.trim()}`)
  }
  writeFileSync(
    join(out, 'build.json'),
    JSON.stringify({ builtAt: new Date().toISOString(), serverCommit: serverCommit(), tables: EXTRACT_TABLES }, null, 2) + '\n',
  )
  log(`Dumped ${EXTRACT_TABLES.length} tables to ${out}`)
}

async function main() {
  if (!existsSync(join(source, 'data/coa-world/baseline.json'))) {
    throw new Error(`${source} is not a server checkout. Run npm run data:fetch first.`)
  }
  if (!args['skip-import']) await importPackage()
  await applyUpdates()
  await dumpTables()
}

main().catch((err: unknown) => {
  console.error(err instanceof Error ? err.message : err)
  process.exit(1)
})
