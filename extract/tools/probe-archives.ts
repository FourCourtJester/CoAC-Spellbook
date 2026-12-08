/**
 * A one-off probe: which of the client's archives hold the DBC files the pipeline reads, and which
 * DBC files the most recently changed archives hold, to see where a client patch put its changes.
 * Prints what it finds to data/archive-probe.txt.
 *
 *   npm run data:probe-archives                      (uses the client path saved by npm run update)
 *   npm run data:probe-archives -- --client "C:\path\to\client"
 *   npm run data:probe-archives -- --recent 3        (list the 3 newest archives' DBC files)
 *
 * Where an archive outside the load order holds a different copy of a file, it compares that copy
 * with the one used, record by record: Spell.dbc by field name, the others by column.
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
import { DbcFile } from './extract/dbc.ts'
import { readSpellEntry } from './extract/spellEntry.ts'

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
/** For the file only: the long lists of what differs. */
const detail = (s: string) => lines.push(s)

/** A short fingerprint of a DBC file: its record count and the start of its SHA-1. */
function fingerprint(data: Uint8Array): string {
  const view = new DataView(data.buffer, data.byteOffset, data.byteLength)
  const records = data.length >= 8 ? view.getUint32(4, true) : 0
  return `${String(records).padStart(7)} records  ${createHash('sha1').update(data).digest('hex').slice(0, 10)}`
}

const hash = (data: Uint8Array) => createHash('sha1').update(data).digest('hex')

/** How many records only one copy has, and how many both have but differ, with the details in the file. */
function compare(name: string, used: DbcFile, other: DbcFile) {
  const a = used.index()
  const b = other.index()
  const onlyUsed = [...a.keys()].filter((id) => !b.has(id)).sort((x, y) => x - y)
  const onlyOther = [...b.keys()].filter((id) => !a.has(id)).sort((x, y) => x - y)
  const changed: string[] = []
  const spells = name === 'Spell' && used.fields === other.fields
  const fields = Math.min(used.fields, other.fields)
  if (used.fields !== other.fields) log(`  field counts differ: ${used.fields} used, ${other.fields} here`)
  for (const [id, row] of a) {
    const otherRow = b.get(id)
    if (otherRow === undefined) continue
    if (spells) {
      const x = readSpellEntry(used, row) as unknown as Record<string, unknown>
      const y = readSpellEntry(other, otherRow) as unknown as Record<string, unknown>
      const keys = [...new Set([...Object.keys(x), ...Object.keys(y)])]
      const diffs = keys
        .filter((k) => JSON.stringify(x[k]) !== JSON.stringify(y[k]))
        .map((k) => `${k} ${show(x[k])} -> ${show(y[k])}`)
      if (diffs.length) changed.push(`    ${id} ${String(x.spellName ?? y.spellName ?? '')}: ${diffs.join('; ')}`)
      continue
    }
    const diffs: string[] = []
    for (let f = 1; f < fields; f++) {
      const x = used.uint(row, f)
      const y = other.uint(otherRow, f)
      if (x === y || sameString(used, row, other, otherRow, f)) continue
      diffs.push(`column ${f} ${x} -> ${y}`)
    }
    if (diffs.length) changed.push(`    ${id}: ${diffs.join('; ')}`)
  }
  log(`  ${onlyOther.length} records only here, ${onlyUsed.length} only in the copy used, ${changed.length} in both but different`)
  // Spells by name as well, so they can be looked up in the game.
  const label = (dbc: DbcFile, rows: Map<number, number>) => (id: number) =>
    name === 'Spell' ? `${id} ${dbc.string(rows.get(id)!, 136)}` : String(id)
  const ids = (list: number[], show: (id: number) => string) =>
    list.slice(0, 200).map(show).join(', ') + (list.length > 200 ? `, and ${list.length - 200} more` : '')
  if (onlyOther.length) detail(`  only here: ${ids(onlyOther, label(other, b))}`)
  if (onlyUsed.length) detail(`  only in the copy used: ${ids(onlyUsed, label(used, a))}`)
  if (changed.length) detail('  different (the copy used -> this copy):')
  for (const line of changed.slice(0, 3000)) detail(line)
  if (changed.length > 3000) detail(`    and ${changed.length - 3000} more`)
}

const show = (v: unknown) => (v === undefined ? '-' : JSON.stringify(v))

/** Whether a column that differs is a string at both ends with the same text (offsets move between files). */
function sameString(a: DbcFile, rowA: number, b: DbcFile, rowB: number, field: number): boolean {
  try {
    const x = a.string(rowA, field)
    return x !== '' && x === b.string(rowB, field)
  } catch {
    return false
  }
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
  const copies = new Map<string, { path: string; data: Uint8Array }[]>()
  for (const { name } of DBC_FILES) {
    const inner = `DBFilesClient\\${name}.dbc`
    const holders = [...[...archives].reverse(), ...unrecognised].filter((p) => opened.get(p)?.hasFile(inner))
    log()
    log(`${name}.dbc`)
    if (!holders.length) log('  (in no archive)')
    let used = false
    for (const path of holders) {
      const file = opened.get(path)!.openFile(inner)
      let data: Uint8Array
      try {
        data = file.read().slice()
      } finally {
        file.close()
      }
      const print = fingerprint(data)
      copies.set(name, [...(copies.get(name) ?? []), { path, data }])
      const mark = !archives.includes(path) ? 'outside' : used ? '' : 'used'
      if (archives.includes(path)) used = true
      log(`  ${mark.padEnd(8)}${path.padEnd(28)}${modified(path).toISOString().slice(0, 16)}  ${print}`)
    }
  }

  for (const [name, held] of copies) {
    const used = held.find((c) => archives.includes(c.path))
    if (!used) continue
    const usedHash = hash(used.data)
    for (const other of held.filter((c) => !archives.includes(c.path) && hash(c.data) !== usedHash)) {
      log()
      log(`${name}.dbc in ${other.path}, against ${used.path} (the copy used):`)
      try {
        compare(name, new DbcFile(Buffer.from(used.data)), new DbcFile(Buffer.from(other.data)))
      } catch (err) {
        log(`  could not compare: ${err instanceof Error ? err.message : String(err)}`)
      }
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
