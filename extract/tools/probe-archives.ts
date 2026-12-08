/**
 * A one-off probe: which of the client's archives hold the DBC files the pipeline reads, and which
 * DBC files the most recently changed archives hold, to see where a client patch put its changes.
 * Prints what it finds to data/archive-probe.txt.
 *
 *   npm run data:probe-archives                      (uses the client path saved by npm run update)
 *   npm run data:probe-archives -- --client "C:\path\to\client"
 *   npm run data:probe-archives -- --recent 3        (list the 3 newest archives' DBC files)
 *
 * The game must be closed: the client locks its archives while running.
 */
import './dbc/production.ts'
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { parseArgs } from 'node:util'
import { FS, MPQ } from '@wowserhq/stormjs'
import { openClient } from './dbc/clientArchives.ts'
import { DBC_FILES } from './dbc/files.ts'
import { toLocalPath } from './dbc/paths.ts'

const { values: args, positionals } = parseArgs({
  options: {
    client: { type: 'string' },
    recent: { type: 'string', default: '3' },
    out: { type: 'string', default: 'data/archive-probe.txt' },
  },
  allowPositionals: true,
})

const lines: string[] = []
const log = (s = '') => {
  lines.push(s)
  console.log(s)
}

/** A short fingerprint of a DBC file: its record count and the start of its SHA-1. */
function fingerprint(data: Uint8Array): string {
  const view = new DataView(data.buffer, data.byteOffset, data.byteLength)
  const records = data.length >= 8 ? view.getUint32(4, true) : 0
  return `${String(records).padStart(7)} records  ${createHash('sha1').update(data).digest('hex').slice(0, 10)}`
}

async function main() {
  const settings = existsSync('data/local.json') ? (JSON.parse(readFileSync('data/local.json', 'utf8')) as { client?: string }) : {}
  const given = args.client !== undefined ? [args.client, ...positionals].join(' ') : settings.client
  if (!given) throw new Error('No client path: pass --client "<path>" or run npm run update with one first.')

  const client = await openClient(toLocalPath(given))
  const { dataDir, archives, unrecognised } = client
  client.close()

  FS.mkdir('/probe')
  FS.mount(FS.filesystems.NODEFS, { root: dataDir }, '/probe')
  const all = [...archives, ...unrecognised]
  const opened = new Map<string, MPQ>()
  for (const path of all) {
    try {
      opened.set(path, await MPQ.open(`/probe/${path}`, 'r'))
    } catch {
      log(`Could not open ${path}`)
    }
  }
  const modified = (path: string) => statSync(join(dataDir, path)).mtime

  log(`Archives in ${dataDir}`)
  log()
  log('Each DBC file the pipeline reads, in every archive that has it (load order, highest first;')
  log('"used" is the copy the pipeline takes, "outside" an archive the stock load order skips):')
  for (const { name } of DBC_FILES) {
    const inner = `DBFilesClient\\${name}.dbc`
    const holders = [...[...archives].reverse(), ...unrecognised].filter((p) => opened.get(p)?.hasFile(inner))
    log()
    log(`${name}.dbc`)
    if (!holders.length) log('  (in no archive)')
    let used = false
    for (const path of holders) {
      const file = opened.get(path)!.openFile(inner)
      let print: string
      try {
        print = fingerprint(file.read().slice())
      } finally {
        file.close()
      }
      const mark = !archives.includes(path) ? 'outside' : used ? '' : 'used'
      if (archives.includes(path)) used = true
      log(`  ${mark.padEnd(8)}${path.padEnd(28)}${modified(path).toISOString().slice(0, 16)}  ${print}`)
    }
  }

  const recent = [...opened.keys()].sort((a, b) => +modified(b) - +modified(a)).slice(0, Number(args.recent))
  for (const path of recent) {
    log()
    log(`DBC files in ${path} (modified ${modified(path).toISOString().slice(0, 16)}):`)
    let names: string[]
    try {
      names = opened.get(path)!.search('DBFilesClient\\*').map((f: { fileName: string }) => f.fileName)
    } catch {
      log('  (no file list: it cannot be searched)')
      continue
    }
    if (!names.length) log('  (none)')
    for (const n of names.sort()) log(`  ${n.slice('DBFilesClient\\'.length)}`)
  }

  for (const mpq of opened.values()) mpq.close()
  FS.unmount('/probe')
  writeFileSync(args.out!, lines.join('\n') + '\n')
  console.log(`\nSaved to ${args.out}`)
}

main().catch((err: unknown) => {
  console.error(err instanceof Error ? err.message : err)
  process.exit(1)
})
