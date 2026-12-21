/**
 * A one-off probe: how the game's talent window draws the lines between talents. The window is the
 * client's own UI code (the Ascension_CharacterAdvancement addon and the talent node data beside
 * it), so this pulls those files out of the archives (and any unpacked addon folder on disk), then
 * prints the parts that look like line drawing to work/talent-lines-probe.txt.
 *
 *   npm run data:probe-lines                       (uses the client path saved by npm run update)
 *   npm run data:probe-lines -- --client "C:\path\to\client"
 *
 * The files themselves are copied to work/client-ui/ to read in full. Neither is committed: they
 * are the game's own code. The game must be closed: the client locks its archives while running.
 */
import '../dbc/production.ts'
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'
import { parseArgs } from 'node:util'
import { openClient } from '../dbc/clientArchives.ts'
import { toLocalPath } from '../dbc/paths.ts'

const { values: args, positionals } = parseArgs({
  options: {
    client: { type: 'string' },
    out: { type: 'string', default: 'work/talent-lines-probe.txt' },
    copy: { type: 'string', default: 'work/client-ui' },
  },
  allowPositionals: true,
})

const lines: string[] = []
const log = (s = '') => {
  lines.push(s)
  console.log(s)
}

/** The talent window's files: its addon, the node data and the shared advancement code. */
const WANTED = /CharacterAdvancement|TalentNode|Ascension_Collections|TalentFrame|TalentTree/i
/** Code that draws or names a line, an arrow or a branch between nodes. */
const DRAWS =
  /CreateLine|SetStartPoint|SetEndPoint|SetThickness|DrawLine|Arrow|Branch|Connect(ion|or)|NodeLine|Lines?\b|LinePool|SetRotation|Parent(ID|Node)|Child(ren|IDs?)\b|RequiredIDs|Edges?\b/i

/** Files on disk under `dir` whose path matches, a few levels deep. */
function findOnDisk(dir: string, depth = 7): string[] {
  if (depth < 0 || !existsSync(dir)) return []
  const out: string[] = []
  for (const name of readdirSync(dir)) {
    const path = join(dir, name)
    let stat
    try {
      stat = statSync(path)
    } catch {
      continue
    }
    if (stat.isDirectory()) out.push(...findOnDisk(path, depth - 1))
    else if (/\.(lua|xml|toc)$/i.test(name) && WANTED.test(path)) out.push(path)
  }
  return out
}

async function main() {
  const settings = existsSync('work/local.json') ? (JSON.parse(readFileSync('work/local.json', 'utf8')) as { client?: string }) : {}
  const given = args.client !== undefined ? [args.client, ...positionals].join(' ') : settings.client
  if (!given) throw new Error('No client path: pass --client "<path>".')
  const clientDir = toLocalPath(given)

  const files: { where: string; name: string; text: string }[] = []
  for (const path of findOnDisk(clientDir)) {
    files.push({ where: 'disk', name: relative(clientDir, path), text: readFileSync(path, 'utf8') })
  }
  const client = await openClient(clientDir)
  const textures: string[] = []
  try {
    for (const name of client.search('*')) {
      if (!WANTED.test(name)) continue
      if (/\.blp$/i.test(name)) {
        textures.push(name)
        continue
      }
      if (!/\.(lua|xml|toc)$/i.test(name)) continue
      const found = client.read(name)
      if (found) files.push({ where: found.archive, name, text: Buffer.from(found.data).toString('utf8') })
    }
  } finally {
    client.close()
  }

  log(`=== ${files.length} files of the talent window ===`)
  for (const f of files) log(`${f.where}\t${f.name}\t${f.text.length} characters`)
  log()
  log(`=== ${textures.length} textures beside them ===`)
  for (const t of textures) log(t)
  log()

  for (const f of files) {
    const target = join(args.copy!, f.where === 'disk' ? 'disk' : 'archives', ...f.name.split(/[\\/]/))
    mkdirSync(dirname(target), { recursive: true })
    writeFileSync(target, f.text)

    const fileLines = f.text.split(/\r?\n/)
    const hits = fileLines.flatMap((l, i) => (DRAWS.test(l) ? [i] : []))
    if (hits.length === 0) continue
    log(`=== ${f.name} (${f.where}): ${hits.length} lines that look like drawing lines ===`)
    let shownTo = -1
    let blocks = 0
    for (const i of hits) {
      if (i <= shownTo) continue
      if (++blocks > 40) {
        log('... more in the copied file')
        break
      }
      const from = Math.max(0, i - 6)
      shownTo = Math.min(fileLines.length - 1, i + 10)
      log(`[line ${i + 1}]`)
      log(fileLines.slice(from, shownTo + 1).join('\n'))
      log()
    }
  }

  writeFileSync(args.out!, lines.join('\n') + '\n')
  console.log(`\nSaved to ${args.out}; the files themselves are in ${args.copy}/`)
}

main().catch((err: unknown) => {
  console.error(err instanceof Error ? err.message : err)
  process.exit(1)
})
