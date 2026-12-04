/**
 * A one-off probe: where the client keeps each talent's place in its tree (row and column), so the
 * planner can list talents in tree order. Prints what it finds to data/talent-layout-probe.txt.
 *
 *   npm run data:probe-layout                      (uses the client path saved by npm run update)
 *   npm run data:probe-layout -- --client "C:\path\to\client"
 *
 * It also prints each tab in the order the planner lists it, from the row and column it reads.
 *
 * It looks in two places:
 *   1. the client's talent node data (CoATalentNodeData.lua in the Ascension_Collections addon),
 *      in the archives or on disk: the start of the file and the nodes of one class;
 *   2. data/dbc/CharacterAdvancement.dbc: every field of that class's entries, to spot the ones
 *      that look like a row and a column.
 *
 * The game must be closed: the client locks its archives while running.
 */
import './dbc/production.ts'
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { parseArgs } from 'node:util'
import { openClient } from './dbc/clientArchives.ts'
import { toLocalPath } from './dbc/paths.ts'
import { ClientData } from './extract/clientData.ts'
import { DbcFile } from './extract/dbc.ts'
import { treePosition } from './extract/talents.ts'

const { values: args, positionals } = parseArgs({
  options: {
    client: { type: 'string' },
    // Primalist by default: Grovekeeper's talents are the ones being checked.
    class: { type: 'string', default: '31' },
    out: { type: 'string', default: 'data/talent-layout-probe.txt' },
  },
  allowPositionals: true,
})

const lines: string[] = []
const log = (s = '') => {
  lines.push(s)
  console.log(s)
}

const classId = Number(args.class)
const dbcDir = 'data/dbc'

/** The CharacterAdvancement entry IDs and spells of the class, from the DBC files. */
function classEntries(): { row: number; id: number; spell: number; tab: number }[] {
  const types = DbcFile.read(join(dbcDir, 'CharacterAdvancementClassTypes.dbc'))
  const typeIds = new Set<number>()
  for (let r = 0; r < types.records; r++) if (types.uint(r, 2) === classId) typeIds.add(types.uint(r, 0))
  const adv = DbcFile.read(join(dbcDir, 'CharacterAdvancement.dbc'))
  const out = []
  for (let r = 0; r < adv.records; r++) {
    if (typeIds.has(adv.uint(r, 32))) out.push({ row: r, id: adv.uint(r, 0), spell: adv.uint(r, 5), tab: adv.uint(r, 33) })
  }
  return out
}

function probeDbc(client: ClientData | undefined) {
  log('=== CharacterAdvancement.dbc ===')
  if (!existsSync(join(dbcDir, 'CharacterAdvancement.dbc'))) {
    log('Not in data/dbc: run npm run update with the client path first.')
    return
  }
  const adv = DbcFile.read(join(dbcDir, 'CharacterAdvancement.dbc'))
  const entries = classEntries()
  log(`${adv.records} entries, ${adv.fields} fields; ${entries.length} for class ${classId}`)
  // Fields that vary between the class's entries but stay small: likely a row, a column or a tier.
  const small: number[] = []
  for (let f = 0; f < adv.fields; f++) {
    const values = new Set(entries.map((e) => adv.int(e.row, f)))
    if (values.size > 1 && [...values].every((v) => v >= 0 && v <= 40)) small.push(f)
  }
  log(`Fields with small values that differ between entries: ${small.join(', ')}`)
  log()
  log(['entry', 'tab', 'spell', 'name', ...small.map((f) => `f${f}`)].join('\t'))
  for (const e of entries.sort((a, b) => a.tab - b.tab || a.id - b.id)) {
    const name = client?.spellName(e.spell) ?? ''
    log([e.id, e.tab, e.spell, name, ...small.map((f) => adv.int(e.row, f))].join('\t'))
  }
  log()
  log('=== Tree positions (the floats two bytes into field 99: row, column) ===')
  log('Each tab in the order the planner lists it. Check a tree against the game.')
  let tab = -1
  const placed = entries.map((e) => ({ ...e, pos: treePosition(adv, e.row) }))
  placed.sort((a, b) => a.tab - b.tab || a.pos[0] - b.pos[0] || a.pos[1] - b.pos[1] || a.id - b.id)
  for (const e of placed) {
    if (e.tab !== tab) log(`--- tab ${(tab = e.tab)}`)
    log(`row ${e.pos[0]}\tcol ${e.pos[1]}\t${client?.spellName(e.spell) ?? e.spell}`)
  }
  log()
  log('Every field of the first three entries:')
  for (const e of entries.slice(0, 3)) {
    log(`entry ${e.id}: ${Array.from({ length: adv.fields }, (_, f) => `${f}=${adv.int(e.row, f)}`).join(' ')}`)
  }
  log()
}

/** Files on disk under `dir` whose name matches, a few levels deep. */
function findOnDisk(dir: string, match: RegExp, depth = 6): string[] {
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
    if (stat.isDirectory()) out.push(...findOnDisk(path, match, depth - 1))
    else if (match.test(name)) out.push(path)
  }
  return out
}

async function probeLua(clientDir: string) {
  log('=== CoATalentNodeData.lua ===')
  const texts: { where: string; text: string }[] = []
  for (const path of findOnDisk(clientDir, /TalentNode/i)) texts.push({ where: path, text: readFileSync(path, 'utf8') })
  const client = await openClient(clientDir)
  try {
    for (const name of client.search('*TalentNode*')) {
      const found = client.read(name)
      if (found) texts.push({ where: `${found.archive}: ${name}`, text: Buffer.from(found.data).toString('utf8') })
    }
  } finally {
    client.close()
  }
  if (texts.length === 0) {
    log('Not found on disk or in the archives.')
    return
  }
  const spells = new Set(existsSync(join(dbcDir, 'CharacterAdvancement.dbc')) ? classEntries().map((e) => String(e.spell)) : [])
  for (const { where, text } of texts) {
    log(`--- ${where} (${text.length} characters)`)
    log(text.slice(0, 3000))
    log('...')
    // The nodes that mention one of the class's spells, with the lines around them.
    const fileLines = text.split(/\r?\n/)
    let shown = 0
    for (let i = 0; i < fileLines.length && shown < 25; i++) {
      const numbers = fileLines[i]!.match(/\d{4,}/g) ?? []
      if (!numbers.some((n) => spells.has(n))) continue
      log(`[line ${i + 1}]`)
      log(fileLines.slice(Math.max(0, i - 8), i + 12).join('\n'))
      log()
      shown++
      i += 12
    }
  }
}

async function main() {
  const settings = existsSync('data/local.json') ? (JSON.parse(readFileSync('data/local.json', 'utf8')) as { client?: string }) : {}
  const given = args.client !== undefined ? [args.client, ...positionals].join(' ') : settings.client
  const loaded = ClientData.tryLoad(dbcDir)
  const clientData = typeof loaded === 'string' ? undefined : loaded
  probeDbc(clientData)
  if (given) await probeLua(toLocalPath(given))
  else log('No client path: pass --client "<path>" to look for the talent node data too.')
  writeFileSync(args.out!, lines.join('\n') + '\n')
  console.log(`\nSaved to ${args.out}`)
}

main().catch((err: unknown) => {
  console.error(err instanceof Error ? err.message : err)
  process.exit(1)
})
