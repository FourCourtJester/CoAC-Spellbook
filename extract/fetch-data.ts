/**
 * Fetches the parts of the CoAC server repository the data pipeline needs into work/server:
 * the world package (data/coa-world), the SQL updates (data/sql), the modules' SQL, and the C++
 * scripts (to place bosses that are summoned rather than spawned).
 *
 *   npm run data:fetch [-- --ref <branch|tag|sha|latest-live>]
 *
 * The repository and default ref come from config/data-source.json. It is a shallow, sparse
 * clone, so only those directories are downloaded. Running it again updates the checkout to the
 * latest commit of the ref. The world package's checksum is verified against its baseline.json.
 * A live-* tag is kept on the checkout, so the extract can tell which live release it is.
 */
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { createReadStream, existsSync, mkdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { parseArgs } from 'node:util'

interface DataSource {
  repo: string
  ref: string
}

/** Paths checked out from the server repository (gitignore-style patterns). */
const SPARSE_PATTERNS = [
  '/data/coa-world/',
  '/data/sql/',
  '/modules/*/data/sql/',
  // C++ scripts: used to place scripted bosses that have no spawn row.
  '/src/server/scripts/',
  // CoAC's own systems: the release stages that open raids and difficulties.
  '/src/server/coa/',
  // Its own files in the core's combat code, which name spells too (GAME_DIRS in scriptSpells.ts).
  '/src/server/game/Combat/**/Ascension*',
  '/src/server/game/Entities/Pet/**/Ascension*',
  '/src/server/game/Entities/Unit/**/Ascension*',
  '/src/server/game/Spells/**/Ascension*',
  '/modules/*/src/',
]

const { values: args } = parseArgs({
  options: {
    ref: { type: 'string' },
    dir: { type: 'string', default: 'work/server' },
  },
})

const source = JSON.parse(readFileSync('config/data-source.json', 'utf8')) as DataSource
const ref = args.ref ?? source.ref
const dir = args.dir!

function git(...gitArgs: string[]): string {
  return execFileSync('git', ['-C', dir, ...gitArgs], {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'inherit'],
    env: { ...process.env, GIT_LFS_SKIP_SMUDGE: '1' },
  }).trim()
}

async function sha256File(path: string): Promise<string> {
  const hash = createHash('sha256')
  for await (const chunk of createReadStream(path)) hash.update(chunk as Buffer)
  return hash.digest('hex')
}

/**
 * Resolves "latest-live" to the newest live-YYYY-MM-DD[.N] tag, which marks what the live realm
 * runs. Any other ref is used as given.
 */
function resolveRef(url: string, requested: string): string {
  if (requested !== 'latest-live') return requested
  const out = execFileSync('git', ['ls-remote', '--tags', '--refs', url, 'live-*'], { encoding: 'utf8' })
  const tags = out
    .split('\n')
    .map((line) => line.split('\trefs/tags/')[1])
    .filter((t): t is string => !!t && /^live-\d{4}-\d{2}-\d{2}(\.\d+)?$/.test(t))
  if (tags.length === 0) throw new Error(`No live-* tags found in ${url}`)
  const key = (t: string) => {
    const [, date, n] = /^live-(\d{4}-\d{2}-\d{2})(?:\.(\d+))?$/.exec(t)!
    return `${date}.${(n ?? '0').padStart(4, '0')}`
  }
  return tags.sort((a, b) => (key(a) < key(b) ? -1 : 1)).at(-1)!
}

async function main() {
  const url = `https://github.com/${source.repo}.git`
  const resolvedRef = resolveRef(url, ref)
  if (!existsSync(join(dir, '.git'))) {
    mkdirSync(dir, { recursive: true })
    git('init', '-q')
    git('remote', 'add', 'origin', url)
    git('sparse-checkout', 'set', '--no-cone', ...SPARSE_PATTERNS)
  } else {
    git('remote', 'set-url', 'origin', url)
    git('sparse-checkout', 'set', '--no-cone', ...SPARSE_PATTERNS)
  }

  console.log(`Fetching ${source.repo}@${resolvedRef}`)
  git('fetch', '-q', '--depth', '1', '--filter=blob:none', 'origin', resolvedRef)
  git('checkout', '-q', '--force', '--detach', 'FETCH_HEAD')
  const commit = git('rev-parse', 'HEAD')
  console.log(`Checked out ${commit}`)
  // Keep the live tag on the checkout: the extract numbers the data's release from it.
  if (/^live-\d{4}-\d{2}-\d{2}(\.\d+)?$/.test(resolvedRef)) git('tag', '-f', resolvedRef, 'HEAD')

  const pkgDir = join(dir, 'data/coa-world')
  const baseline = JSON.parse(readFileSync(join(pkgDir, 'baseline.json'), 'utf8')) as {
    archive: string
    sha256: string
  }
  const actual = await sha256File(join(pkgDir, baseline.archive))
  if (actual !== baseline.sha256) {
    throw new Error(`${baseline.archive}: checksum ${actual} does not match baseline ${baseline.sha256}`)
  }
  console.log(`${baseline.archive} verified`)
}

main().catch((err: unknown) => {
  console.error(err instanceof Error ? err.message : err)
  process.exit(1)
})
