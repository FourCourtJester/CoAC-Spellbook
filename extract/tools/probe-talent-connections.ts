/**
 * A one-off probe: which CharacterAdvancement.dbc column holds an entry's ConnectedNodes, the
 * talents the game's tree draws a line to (Descension_TalentUI\TalentTreeBase.lua,
 * CreateNodeConnections). The client's UI names the field but not its place in the file, so this
 * scans every byte offset of the record for values that are other entries of the same tree, and
 * prints the best candidates with where the entries they name sit.
 *
 *   npm run data:probe-connections                       (uses the client path saved by npm run update)
 *   npm run data:probe-connections -- --client "C:\path\to\client"
 *
 * Saves its output to data/talent-connections-probe.txt (not committed). The game must be closed.
 */
import './dbc/production.ts'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { parseArgs } from 'node:util'
import { openClient } from './dbc/clientArchives.ts'
import { toLocalPath } from './dbc/paths.ts'
import { DbcFile } from './extract/dbc.ts'
import { treePosition } from './extract/talents.ts'

const { values: args, positionals } = parseArgs({
  options: {
    client: { type: 'string' },
    out: { type: 'string', default: 'data/talent-connections-probe.txt' },
  },
  allowPositionals: true,
})

const lines: string[] = []
const log = (s = '') => {
  lines.push(s)
  console.log(s)
}

/** Fields the extraction already knows, to label the scan. */
const KNOWN: Record<number, string> = { 0: 'ID', 2: 'RequiredIDs[0]', 3: 'RequiredIDs[1]', 4: 'RequiredIDs[2]', 29: 'Group', 32: 'ClassType', 33: 'Tab' }

async function main() {
  const settings = existsSync('data/local.json') ? (JSON.parse(readFileSync('data/local.json', 'utf8')) as { client?: string }) : {}
  const given = args.client !== undefined ? [args.client, ...positionals].join(' ') : settings.client
  if (!given) throw new Error('No client path: pass --client "<path>".')
  const client = await openClient(toLocalPath(given))
  let buf: Buffer
  let archive: string
  try {
    const found = client.read('DBFilesClient\\CharacterAdvancement.dbc')
    if (!found) throw new Error('The client has no DBFilesClient\\CharacterAdvancement.dbc.')
    buf = Buffer.from(found.data)
    archive = found.archive
  } finally {
    client.close()
  }

  const adv = new DbcFile(buf, 'CharacterAdvancement.dbc')
  const size = adv.recordSize
  log(`CharacterAdvancement.dbc from ${archive}: ${adv.records} records, ${adv.fields} fields, ${size} bytes each`)
  log()

  const rowOf = adv.index()
  const tree = (r: number) => `${adv.uint(r, 32)}|${adv.uint(r, 33)}`
  const places = Array.from({ length: adv.records }, (_, r) => treePosition(adv, r))
  const place = (r: number) => places[r] ?? [0, 0]
  const at = (r: number, byte: number) => buf.readUInt32LE(20 + r * size + byte)

  interface Scan {
    byte: number
    nonzero: number
    hits: number
    above: number
    same: number
    below: number
  }
  const scans: Scan[] = []
  for (let byte = 0; byte + 4 <= size; byte++) {
    const s: Scan = { byte, nonzero: 0, hits: 0, above: 0, same: 0, below: 0 }
    for (let r = 0; r < adv.records; r++) {
      const v = at(r, byte)
      if (!v) continue
      s.nonzero++
      const t = rowOf.get(v)
      if (t === undefined || t === r || tree(t) !== tree(r)) continue
      s.hits++
      const d = place(t)[0] - place(r)[0]
      if (d < 0) s.above++
      else if (d === 0) s.same++
      else s.below++
    }
    if (s.hits >= 10) scans.push(s)
  }
  scans.sort((a, b) => b.hits - a.hits)

  log('=== Byte offsets whose value names another entry of the same tree (best first) ===')
  log('byte\tfield\thits\tnonzero\ttarget above / same row / below\tknown as')
  for (const s of scans.slice(0, 40)) {
    const field = s.byte % 4 === 0 ? String(s.byte / 4) : `${(s.byte / 4).toFixed(2)}`
    log(`${s.byte}\t${field}\t${s.hits}\t${s.nonzero}\t${s.above} / ${s.same} / ${s.below}\t${s.byte % 4 === 0 ? (KNOWN[s.byte / 4] ?? '') : ''}`)
  }
  log()

  // The best candidates that aren't RequiredIDs, with the run of 4-byte steps after each (an array).
  const best = scans.filter((s) => !(s.byte >= 8 && s.byte < 20)).slice(0, 3)
  const biggest = [...new Set(Array.from({ length: adv.records }, (_, r) => tree(r)))]
    .map((t) => ({ t, rows: Array.from({ length: adv.records }, (_, r) => r).filter((r) => tree(r) === t) }))
    .sort((a, b) => b.rows.length - a.rows.length)
  for (const { t, rows } of biggest.slice(0, 2)) {
    log(`=== Tree ${t} (class type | tab): ${rows.length} entries, by row then column ===`)
    log(`id\trow\tcol\trequired\t${best.map((s) => `@${s.byte}..+12`).join('\t')}`)
    rows.sort((a, b) => place(a)[0] - place(b)[0] || place(a)[1] - place(b)[1])
    for (const r of rows) {
      const req = [2, 3, 4].map((f) => adv.uint(r, f)).filter(Boolean)
      const cols = best.map((s) => [0, 4, 8, 12].flatMap((o) => (s.byte + o + 4 <= size ? [at(r, s.byte + o)] : [])).join(','))
      log(`${adv.uint(r, 0)}\t${place(r)[0]}\t${place(r)[1]}\t${req.join(',')}\t${cols.join('\t')}`)
    }
    log()
  }

  // Three whole records, every aligned field, for anything the scan missed.
  log('=== Three records, every 4-byte field (uint / float) ===')
  const sample = (biggest[0]?.rows ?? []).slice(0, 3)
  for (const r of sample) {
    log(`-- entry ${adv.uint(r, 0)}`)
    const parts: string[] = []
    for (let f = 0; f < adv.fields; f++) {
      const u = adv.uint(r, f)
      if (u) parts.push(`${f}=${u}${u > 0x30000000 ? ` (${adv.float(r, f).toFixed(2)})` : ''}`)
    }
    log(parts.join('  '))
  }

  writeFileSync(args.out!, lines.join('\n') + '\n')
  console.log(`\nSaved to ${args.out}`)
}

main().catch((err: unknown) => {
  console.error(err instanceof Error ? err.message : err)
  process.exit(1)
})
