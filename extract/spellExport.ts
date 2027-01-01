/**
 * data/spells.json for simulators (Hourglass): every spell the gear, talents, racials,
 * enchants and consumables lead to, as Spell.dbc has them with the server's changes, and the server's rows for them.
 * See docs/updating-data.md.
 */
import type { ClassTables, ExportedSpell, ScriptSpell, ServerRow, SpellAffect, SpellDataFile } from '../schema/spellSchema.ts'
import { SPELL_SCHEMA_VERSION } from '../schema/spellSchema.ts'
import type { Row, TableSource } from './dumpArchive.ts'
import { spellEntryLinks } from './spellEntry.ts'

/** The server tables the export reads, each undefined when the world data lacks it. */
export interface SpellServerTables {
  bonus?: Row[]
  proc?: Row[]
  procEvent?: Row[]
  scripts?: Row[]
  linked?: Row[]
  petAuras?: Row[]
  groupMembers?: Row[]
  groupRules?: Row[]
  overrides?: Row[]
  descriptions?: Row[]
  ranks?: Row[]
  customAttributes?: Row[]
}

const TABLES: Record<keyof SpellServerTables, string> = {
  bonus: 'spell_bonus_data',
  proc: 'spell_proc',
  procEvent: 'spell_proc_event',
  scripts: 'spell_script_names',
  linked: 'spell_linked_spell',
  petAuras: 'spell_pet_auras',
  groupMembers: 'spell_group',
  groupRules: 'spell_group_stack_rules',
  overrides: 'spell_dbc',
  descriptions: 'coa_client_spell_description',
  ranks: 'spell_ranks',
  customAttributes: 'spell_custom_attr',
}

/** Read before the archive closes. */
export async function readSpellServerTables(archive: TableSource): Promise<SpellServerTables> {
  const out: SpellServerTables = {}
  for (const [key, table] of Object.entries(TABLES) as [keyof SpellServerTables, string][]) {
    if (archive.has(table)) out[key] = await archive.loadTable(table)
  }
  return out
}

const num = (v: Row[string] | undefined) => Number(v) || 0

/** A row as exported: without the free-text comment columns. */
function exportRow(row: Row): ServerRow {
  const out: ServerRow = {}
  for (const [k, v] of Object.entries(row)) if (k !== 'comment' && k !== 'comments') out[k] = v
  return out
}

/**
 * A spell_dbc row: columns at zero or empty left out, as for client spells, and of the text columns
 * only the English ones (the others hold placeholders such as "UPDATE YOUR CLIENT!").
 */
function overrideRow(row: Row): ServerRow {
  const out: ServerRow = {}
  for (const [k, v] of Object.entries(row)) {
    if (v === 0 || v === '' || v === null) continue
    if (k.includes('_Lang_') && !k.endsWith('_Lang_enUS')) continue
    out[k] = v
  }
  return out
}

/**
 * The spells `start` leads to, by their own fields (trigger spells, required and excluded auras)
 * spell_linked_spell both ways and spell_pet_auras, with the server rows that apply to them. A negative spell ID in
 * a server table stands for every rank of the spell (spell_ranks), so a row is kept when any rank
 * is in the export. The server's class tables (classTables.ts) are copied whole, and the scripts' spells (scriptSpells.ts) and SpellAffect.dbc's rows for those in the export. `lookup` gives a spell's row, the
 * client's with the server's changes (ClientData.applyServerSpells); a spell it lacks is followed
 * through the server tables only.
 */
export function buildSpellExport(
  start: Iterable<number>,
  lookup: (id: number) => ExportedSpell | undefined,
  server: SpellServerTables,
  dataVersion: string,
  classTables: ClassTables = {},
  scriptSpells: ScriptSpell[] = [],
  spellAffects?: SpellAffect[],
): SpellDataFile {
  // Rank chains: each spell -> every rank of its spell.
  const chains = new Map<number, number[]>()
  const byFirst = new Map<number, number[]>()
  for (const row of server.ranks ?? []) {
    const first = num(row.first_spell_id)
    let list = byFirst.get(first)
    if (!list) byFirst.set(first, (list = []))
    list.push(num(row.spell_id))
  }
  for (const [first, ids] of byFirst) {
    const all = [...new Set([first, ...ids])]
    for (const id of all) chains.set(id, all)
  }
  const ranksOf = (id: number) => chains.get(Math.abs(id)) ?? [Math.abs(id)]

  // spell_linked_spell, both ways, by the spells' absolute IDs.
  const links = new Map<number, number[]>()
  const addLink = (a: number, b: number) => {
    let list = links.get(a)
    if (!list) links.set(a, (list = []))
    list.push(b)
  }
  for (const row of server.linked ?? []) {
    const a = Math.abs(num(row.spell_trigger))
    const b = Math.abs(num(row.spell_effect))
    if (!a || !b) continue
    addLink(a, b)
    addLink(b, a)
  }

  // spell_pet_auras: the aura a spell puts on the caster's pet, one way.
  for (const row of server.petAuras ?? []) {
    const a = num(row.spell)
    const b = num(row.aura)
    if (a > 0 && b > 0) addLink(a, b)
  }

  const reached = new Set<number>()
  const spells: Record<number, ExportedSpell> = {}
  const queue = [...start].filter((id) => id > 0)
  while (queue.length) {
    const id = queue.pop()!
    if (reached.has(id)) continue
    reached.add(id)
    const spell = lookup(id)
    if (spell) spells[id] = spell
    for (const next of [...(spell ? spellEntryLinks(spell) : []), ...(links.get(id) ?? [])]) {
      if (next > 0 && !reached.has(next)) queue.push(next)
    }
  }

  const touches = (id: number) => ranksOf(id).some((s) => reached.has(s))
  const keep = (rows: Row[] | undefined, column: string) => rows?.filter((r) => touches(num(r[column]))).map(exportRow)

  const out: SpellDataFile['server'] = {}
  const set = <K extends keyof SpellDataFile['server']>(key: K, value: SpellDataFile['server'][K] | undefined) => {
    if (value !== undefined) out[key] = value
  }
  set('bonus', keep(server.bonus, 'entry'))
  set('proc', keep(server.proc, 'SpellId'))
  set('procEvent', keep(server.procEvent, 'entry'))
  set('scripts', keep(server.scripts, 'spell_id'))
  set(
    'linked',
    server.linked?.filter((r) => touches(num(r.spell_trigger)) || touches(num(r.spell_effect))).map(exportRow),
  )
  set('petAuras', server.petAuras?.filter((r) => touches(num(r.spell)) || touches(num(r.aura))).map(exportRow))
  if (server.groupMembers) {
    // A group with a spell here, and the groups those name (a negative spell_id is a group).
    const groups = new Set(server.groupMembers.filter((r) => num(r.spell_id) > 0 && touches(num(r.spell_id))).map((r) => num(r.id)))
    for (let grown = true; grown; ) {
      grown = false
      for (const r of server.groupMembers) {
        const nested = -num(r.spell_id)
        if (nested > 0 && groups.has(num(r.id)) && !groups.has(nested)) {
          groups.add(nested)
          grown = true
        }
      }
    }
    set('groups', {
      members: server.groupMembers.filter((r) => groups.has(num(r.id))).map(exportRow),
      rules: (server.groupRules ?? []).filter((r) => groups.has(num(r.group_id))).map(exportRow),
    })
  }
  set('overrides', server.overrides?.filter((r) => reached.has(num(r.ID))).map(overrideRow))
  set('ranks', keep(server.ranks, 'spell_id'))
  set('customAttributes', keep(server.customAttributes, 'spell_id'))
  // The class tables go in whole, every class's rows: start the export from classTableSpells.
  set('classSpells', classTables.classSpells)
  set('trainerOffers', classTables.trainerOffers)
  set('progression', classTables.progression)
  set('resources', classTables.resources)
  set('rotationRules', classTables.rotationRules)
  set('talentReplacements', classTables.talentReplacements)
  set('taughtAbilities', classTables.taughtAbilities)
  // The scripts' spells, start the export from them too; a row is kept for each that's in it.
  const scripted = scriptSpells.filter((r) => spells[r.spellId])
  if (scripted.length) set('scriptSpells', scripted)

  const affects = spellAffects?.filter((r) => spells[r.modifier])
  return { schemaVersion: SPELL_SCHEMA_VERSION, dataVersion, spells, ...(affects && { spellAffects: affects }), server: out }
}
