/**
 * Spells the server's C++ scripts cast (src/server/coa, and CoAC's own files in the core's combat
 * code, GAME_DIRS): IDs written in the code that no table or
 * Spell.dbc field leads to, such as the Rage a Primalist's Geode Barrage gives. Every whole number
 * of 5 to 7 digits in the sources is a candidate, but for those named or passed as NPCs, items and
 * the like; the ones Spell.dbc has are kept, which drops the masks, timers and the rest.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import type { ScriptSpell } from '../schema/spellSchema.ts'
import { CLASS_DATA, PROGRESSION_DATA, RESOURCE_DATA, TALENT_REPLACEMENT_DATA, TAUGHT_ABILITY_DATA } from './classTables.ts'

export const SCRIPT_DIR = 'src/server/coa'

/**
 * The core's folders where CoAC keeps combat code of its own, in files named `Ascension*`: the
 * Bloodmage's Pooled Vitality, with Visceral Power, is in one. fetch-data.ts checks them out.
 */
export const GAME_DIRS = ['Combat', 'Entities/Pet', 'Entities/Unit', 'Spells'].map((d) => `src/server/game/${d}`)

/** The data headers classTables.ts reads: their IDs come in through the class tables. */
const TABLE_HEADERS = new Set([CLASS_DATA, PROGRESSION_DATA, RESOURCE_DATA, TALENT_REPLACEMENT_DATA, TAUGHT_ABILITY_DATA].map((p) => relative(SCRIPT_DIR, p)))

/**
 * Files whose numbers are other things, many of which are also spell IDs in Spell.dbc: together
 * they would add about 10,000 spells no simulator casts. A spell another file names still comes in.
 */
export const NOT_COMBAT = new Set([
  'AscensionCollectionModelData.h', // creature and display IDs
  'AscensionCollectibleSpellData.h', // mount and pet spells
  'AscensionRaidGearData.h', // item IDs
  'AscensionManastormCheckpoints.h', // checkpoint numbers
  'CoAGameplayTest.cpp', // the server's tests
])

/**
 * The source without its comments. String and character literals are kept as they are, so `//`
 * in a string (a URL) doesn't start a comment and quotes in a comment don't start a string.
 */
export function stripComments(source: string): string {
  return source.replace(/("(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*')|\/\/[^\n]*|\/\*[\s\S]*?\*\//g, (m, literal: string | undefined) =>
    literal ?? (m.startsWith('/*') ? m.replace(/[^\n]/g, '') : ''),
  )
}

/**
 * The whole numbers of 5 to 7 digits in C++ source: not part of a name, a hex number or a decimal
 * one, with an integer suffix (`u`, `ULL`) allowed.
 */
export function wholeNumbers(code: string): number[] {
  return [...code.matchAll(/(?<![\w.])([1-9]\d{4,6})(?:[uU]?[lL]{0,2}|[lL]{0,2}[uU])(?![\w.])/g)].map((m) => Number(m[1]))
}

/**
 * What comes right before a number on its line when the number is something else that may share a
 * spell's ID: a constant named for an NPC, item, quest, sound or visual (`NPC_WAR_FALCON = 50393`), or
 * the argument of a call that takes one (`SendPlaySpellVisual(10290)`, `SummonCreature(`).
 */
const NOT_SPELL_BEFORE =
  /(?:\b(?:NPC|CREATURE|DISPLAY|MODEL|SOUND|VISUAL|GO|GAMEOBJECT|ITEM|QUEST|AREA|ZONE|MAP|ENTRY|FACTION)_\w*\s*=\s*|\b(?:SendPlaySpellVisual|PlayDirectSound|PlayDistanceSound|SetDisplayId|SetNativeDisplayId|SummonCreature|SummonGameObject|FindNearestCreature|FindNearestGameObject|GetItemCount|HasItemCount|AddItem|DestroyItemCount)\s*\(\s*)$/

/** What comes right before a number naming a pet's spell: `SPELL_PET_ACID_SPIT = 55749`. */
const PET_SPELL_BEFORE = /\bSPELL_PET_\w*\s*=\s*$/

/** wholeNumbers, without the ones NOT_SPELL_BEFORE says are something else, each with whether it names a pet's spell. */
export function spellMentions(code: string): { id: number; pet: boolean }[] {
  return [...code.matchAll(/(?<![\w.])([1-9]\d{4,6})(?:[uU]?[lL]{0,2}|[lL]{0,2}[uU])(?![\w.])/g)]
    .map((m) => ({ id: Number(m[1]), before: code.slice(code.lastIndexOf('\n', m.index) + 1, m.index) }))
    .filter(({ before }) => !NOT_SPELL_BEFORE.test(before))
    .map(({ id, before }) => ({ id, pet: PET_SPELL_BEFORE.test(before) }))
}

/** wholeNumbers, without the ones NOT_SPELL_BEFORE says are something else. */
export function spellNumbers(code: string): number[] {
  return spellMentions(code).map((m) => m.id)
}

/**
 * Each `.cpp` and `.h` under src/server/coa but the table headers and NOT_COMBAT, and each
 * `Ascension*` one in GAME_DIRS, by path relative to src/server/coa
 * (`../game/Spells/AscensionPooledVitality.h`).
 */
export function readScriptSources(serverDir: string): { file: string; text: string }[] {
  const root = join(serverDir, SCRIPT_DIR)
  const out: { file: string; text: string }[] = []
  const walk = (dir: string, only?: RegExp) => {
    if (!existsSync(dir)) return
    for (const entry of readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      const path = join(dir, entry.name)
      if (entry.isDirectory()) walk(path, only)
      else if (/\.(cpp|h)$/.test(entry.name) && (!only || only.test(entry.name))) {
        const file = relative(root, path).split('\\').join('/')
        if (!TABLE_HEADERS.has(file) && !NOT_COMBAT.has(file)) out.push({ file, text: readFileSync(path, 'utf8') })
      }
    }
  }
  walk(root)
  for (const dir of GAME_DIRS) walk(join(serverDir, dir), /^Ascension/)
  return out
}

/**
 * The spells the sources name, each with the files it's in, by spell ID, and the files naming it
 * only as a pet's spell. `isSpell` says which numbers are spells (in Spell.dbc).
 */
export function scriptSpells(sources: { file: string; text: string }[], isSpell: (id: number) => boolean): ScriptSpell[] {
  const files = new Map<number, Set<string>>()
  const pet = new Map<number, Set<string>>()
  const other = new Set<string>()
  for (const { file, text } of sources) {
    for (const { id, pet: isPet } of spellMentions(stripComments(text))) {
      let set = files.get(id)
      if (!set) files.set(id, (set = new Set()))
      set.add(file)
      if (!isPet) other.add(`${id}:${file}`)
      else pet.set(id, (pet.get(id) ?? new Set()).add(file))
    }
  }
  return [...files]
    .filter(([id]) => isSpell(id))
    .sort(([a], [b]) => a - b)
    .map(([spellId, set]) => {
      const pets = [...(pet.get(spellId) ?? [])].filter((f) => !other.has(`${spellId}:${f}`)).sort()
      return { spellId, files: [...set].sort(), ...(pets.length && { pet: pets }) }
    })
}
