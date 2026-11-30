/**
 * Downloads the CoA world-database package (baseline.json and its zip) into data/.
 *
 *   npm run data:fetch [-- --ref <branch|tag|sha>] [-- --from <local checkout>]
 *
 * The source repository and default ref come from config/data-source.json. With --from, the files
 * are copied from a local checkout of the server repository instead. The zip is skipped when a
 * copy with the right checksum is already present.
 */
import { createHash } from 'node:crypto'
import { copyFileSync, createReadStream, createWriteStream, existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { Readable } from 'node:stream'
import { pipeline } from 'node:stream/promises'
import { parseArgs } from 'node:util'

interface DataSource {
  repo: string
  ref: string
  path: string
}

const { values: args } = parseArgs({
  options: {
    ref: { type: 'string' },
    from: { type: 'string' },
    out: { type: 'string', default: 'data' },
  },
})

const source = JSON.parse(readFileSync('config/data-source.json', 'utf8')) as DataSource
const ref = args.ref ?? source.ref
const out = args.out!

async function sha256File(path: string): Promise<string> {
  const hash = createHash('sha256')
  for await (const chunk of createReadStream(path)) hash.update(chunk as Buffer)
  return hash.digest('hex')
}

function rawUrl(file: string): string {
  return `https://raw.githubusercontent.com/${source.repo}/${ref}/${source.path}/${file}`
}

async function download(url: string, dest: string): Promise<void> {
  const res = await fetch(url)
  if (!res.ok || !res.body) throw new Error(`GET ${url}: ${res.status} ${res.statusText}`)
  const tmp = `${dest}.part`
  await pipeline(Readable.fromWeb(res.body as never), createWriteStream(tmp))
  renameSync(tmp, dest)
}

async function main() {
  mkdirSync(out, { recursive: true })
  const baselinePath = join(out, 'baseline.json')

  if (args.from) {
    copyFileSync(join(args.from, source.path, 'baseline.json'), baselinePath)
  } else {
    console.log(`Fetching baseline.json from ${source.repo}@${ref}`)
    const res = await fetch(rawUrl('baseline.json'))
    if (!res.ok) throw new Error(`GET baseline.json: ${res.status} ${res.statusText}`)
    writeFileSync(baselinePath, await res.text())
  }

  const baseline = JSON.parse(readFileSync(baselinePath, 'utf8')) as { archive: string; sha256: string }
  const archivePath = join(out, baseline.archive)

  if (existsSync(archivePath) && (await sha256File(archivePath)) === baseline.sha256) {
    console.log(`${baseline.archive} is already present and verified`)
    return
  }

  if (args.from) {
    copyFileSync(join(args.from, source.path, baseline.archive), archivePath)
  } else {
    console.log(`Downloading ${baseline.archive}`)
    await download(rawUrl(baseline.archive), archivePath)
  }

  const actual = await sha256File(archivePath)
  if (actual !== baseline.sha256) {
    throw new Error(`${baseline.archive}: checksum ${actual} does not match baseline ${baseline.sha256}`)
  }
  console.log(`${baseline.archive} downloaded and verified`)
}

main().catch((err: unknown) => {
  console.error(err instanceof Error ? err.message : err)
  process.exit(1)
})
