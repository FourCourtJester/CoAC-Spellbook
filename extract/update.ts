/**
 * One command for a full data refresh:
 *
 *   npm run update -- --client "C:\Conquest of Azeroth\ConquestOfAzerothGame"
 *   npm run update                 (later runs: the client path is remembered)
 *
 * Steps, each skipped when there is nothing to do:
 *   1. Extract the DBC files from the game client (when a client path is known).
 *   2. Fetch the newest live-* tag of the server repository.
 *   3. Rebuild the world database in MySQL (Docker), unless the server commit is unchanged since the
 *      last build. --rebuild forces it.
 *   4. Extract the items into public/data.
 *   5. Extract the icons those items use into public/icons, and the talent trees' backgrounds into
 *      public/talent-backgrounds (when a client path is known).
 *
 * Options:
 *   --client <path>   Game client folder. Saved to data/local.json for next time.
 *   --no-client       Skip the DBC step even if a client path is saved.
 *   --rebuild         Rebuild the database even if the server hasn't changed.
 *   --local-mysql     Use a local MySQL (with --defaults-file) instead of Docker.
 *   --defaults-file   MySQL option file for --local-mysql.
 *   --phase <n>       Passed to the extract step.
 *   --no-commit       Leave the regenerated data uncommitted.
 *   --no-push         Commit, but don't push.
 *
 * When the item data or icons changed, it commits public/data, public/icons,
 * public/talent-backgrounds, reports and config
 * (only those paths, so other work in progress is untouched) as "Refresh item data" and pushes. When nothing changed it
 * says so and commits nothing.
 */
import { execFileSync, spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { parseArgs } from 'node:util'
import { EXTRACT_TABLES } from './tables.ts'

const LOCAL_SETTINGS = 'data/local.json'
const BUILD_INFO = 'data/cache/world/build.json'
const SERVER_DIR = 'data/server'

const { values: args, positionals } = parseArgs({
  options: {
    client: { type: 'string' },
    'no-client': { type: 'boolean', default: false },
    rebuild: { type: 'boolean', default: false },
    'local-mysql': { type: 'boolean', default: false },
    'defaults-file': { type: 'string' },
    phase: { type: 'string' },
    'no-commit': { type: 'boolean', default: false },
    'no-push': { type: 'boolean', default: false },
  },
  // An unquoted client path with spaces arrives in pieces.
  allowPositionals: true,
})

interface LocalSettings {
  client?: string
}

function readSettings(): LocalSettings {
  try {
    return JSON.parse(readFileSync(LOCAL_SETTINGS, 'utf8')) as LocalSettings
  } catch {
    return {}
  }
}

function step(title: string) {
  console.log(`\n=== ${title} ===`)
}

/** Runs a TypeScript script with the same Node, streaming its output. Exits on failure. */
function runScript(script: string, scriptArgs: string[] = []) {
  run(process.execPath, ['--import', 'tsx', script, ...scriptArgs])
}

function run(cmd: string, cmdArgs: string[]) {
  const result = spawnSync(cmd, cmdArgs, { stdio: 'inherit' })
  if (result.error) {
    console.error(`\nCould not run ${cmd}: ${result.error.message}`)
    process.exit(1)
  }
  if (result.status !== 0) {
    console.error(`\nStopped: ${cmd === process.execPath ? cmdArgs[2] : cmd} failed.`)
    process.exit(result.status ?? 1)
  }
}

function serverCommit(): string | undefined {
  try {
    return execFileSync('git', ['-C', SERVER_DIR, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim()
  } catch {
    return undefined
  }
}

/** Why the database needs rebuilding, or undefined when the last build is current. */
function rebuildReason(): string | undefined {
  if (args.rebuild) return 'requested with --rebuild'
  if (!existsSync(BUILD_INFO)) return 'no previous build'
  const info = JSON.parse(readFileSync(BUILD_INFO, 'utf8')) as { serverCommit?: string; tables?: string[] }
  const commit = serverCommit()
  if (!commit || info.serverCommit !== commit) return `server changed (${info.serverCommit?.slice(0, 7) ?? 'unknown'} -> ${commit?.slice(0, 7)})`
  const missing = EXTRACT_TABLES.filter((t) => !info.tables?.includes(t))
  if (missing.length) return `the extractor now needs more tables (${missing.join(', ')})`
  return undefined
}

function main() {
  const settings = readSettings()
  const givenClient = args.client !== undefined ? [args.client, ...positionals].join(' ') : undefined
  const client = args['no-client'] ? undefined : (givenClient ?? settings.client)

  // 1. Client DBC files.
  if (client) {
    step(`1/5  Extract DBC files from ${client}`)
    runScript('scripts/extract-dbc.ts', ['--client', client])
    if (givenClient && givenClient !== settings.client) {
      mkdirSync(dirname(LOCAL_SETTINGS), { recursive: true })
      writeFileSync(LOCAL_SETTINGS, JSON.stringify({ ...settings, client: givenClient }, null, 2) + '\n')
      console.log(`Saved the client path to ${LOCAL_SETTINGS}; next time just run npm run update.`)
    }
  } else {
    step('1/5  Extract DBC files: skipped')
    console.log(
      existsSync('data/dbc')
        ? 'Using the DBC files already in data/dbc. Pass --client "<path>" to re-extract them.'
        : 'No client path and no data/dbc: spell text, set bonuses and crafting details will be limited.\n' +
            'Pass --client "<path to your CoAC client>" to extract them.',
    )
  }

  // 2. Server data.
  step('2/5  Fetch the server data')
  runScript('scripts/fetch-data.ts')

  // 3. World database.
  const reason = rebuildReason()
  if (reason) {
    step(`3/5  Build the world database (${reason})`)
    if (args['local-mysql']) {
      runScript('scripts/build-db.ts', args['defaults-file'] ? ['--defaults-file', args['defaults-file']] : [])
    } else {
      run('docker', ['compose', 'up', '-d', '--wait', 'mysql'])
      runScript('scripts/build-db.ts', [
        '--mysql',
        'docker exec -i coa-bis-mysql mysql -uroot',
        '--mysqldump',
        'docker exec -i coa-bis-mysql mysqldump -uroot',
      ])
    }
  } else {
    step('3/5  Build the world database: skipped (server unchanged since the last build)')
  }

  // 4. Items.
  step('4/5  Extract the items')
  runScript('scripts/extract/main.ts', args.phase ? ['--phase', args.phase] : [])

  // 5. Icons.
  if (client) {
    step('5/5  Extract the icons')
    runScript('scripts/extract-icons.ts', ['--client', client])
  } else {
    step('5/5  Extract the icons: skipped (no client path)')
  }

  commitData()
}

/** Paths a data refresh commits. */
const DATA_PATHS = ['public/data', 'public/icons', 'public/talent-backgrounds', 'reports', 'config']

function git(gitArgs: string[]): { ok: boolean; out: string } {
  const result = spawnSync('git', gitArgs, { encoding: 'utf8' })
  return { ok: result.status === 0, out: `${result.stdout ?? ''}${result.stderr ?? ''}`.trim() }
}

function commitData() {
  step('Commit')
  if (!git(['rev-parse', '--is-inside-work-tree']).ok) {
    console.log('Not a git checkout: nothing to commit.')
    return
  }
  // The item data, icons, the game's tooltip texts and the item scaling ladders decide whether there
  // is anything worth committing; the other reports change with them.
  const changed = git([
    'status', '--porcelain', '--', 'public/data', 'public/icons', 'public/talent-backgrounds',
    'reports/client-tooltips.md', 'reports/item-scaling.md',
  ]).out
  if (!changed) {
    console.log('The item data, icons, tooltip texts and item scaling are unchanged: nothing to commit.')
    return
  }
  const manifest = JSON.parse(readFileSync('public/data/manifest.json', 'utf8')) as {
    dataVersion: string
    release?: string
    phase: number
    counts: { items: number }
    source: { serverCommit?: string }
  }
  const summary =
    (manifest.release ? `release ${manifest.release}, ` : '') +
    `${manifest.counts.items} items, phase ${manifest.phase}, ` +
    `server ${manifest.source.serverCommit?.slice(0, 7) ?? 'unknown'}, data version ${manifest.dataVersion}`
  if (args['no-commit']) {
    console.log(`The item data, icons, tooltip texts or item scaling changed (${summary}). Not committed (--no-commit).`)
    return
  }

  // Stage first so new files are included, then commit only these paths (git refuses missing ones).
  const paths = DATA_PATHS.filter((p) => existsSync(p))
  const add = git(['add', '--', ...paths])
  if (!add.ok) {
    console.error(`git add failed:\n${add.out}`)
    process.exit(1)
  }
  const commit = git(['commit', '-m', 'Refresh item data', '-m', summary, '--', ...paths])
  if (!commit.ok) {
    console.error(`git commit failed:\n${commit.out}`)
    process.exit(1)
  }
  console.log(`Committed "Refresh item data" (${summary}).`)

  if (args['no-push']) {
    console.log('Not pushed (--no-push). Push with: git push')
    return
  }
  const hasUpstream = git(['rev-parse', '--abbrev-ref', '--symbolic-full-name', '@{u}']).ok
  const push = git(hasUpstream ? ['push'] : ['push', '-u', 'origin', 'HEAD'])
  if (push.ok) {
    console.log('Pushed.')
  } else {
    console.log(`\nThe push was rejected:\n${push.out}\n`)
    console.log('Your commit is safe locally. The remote has commits you don\'t; bring them in and push again:')
    console.log('  git pull --no-rebase')
    console.log('  git push')
  }
}

main()
