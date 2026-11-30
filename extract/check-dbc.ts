/**
 * Checks the client DBC files in data/dbc: which are present, whether each is a valid WDBC file,
 * and which optional ones would fill remaining gaps.
 *
 *   npm run data:check-dbc [-- --dir data/dbc]
 */
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { parseArgs } from 'node:util'
import { DbcFile } from './extract/dbc.ts'

const FILES: { name: string; required: boolean; fields: number; use: string }[] = [
  { name: 'Spell', required: true, fields: 234, use: 'spell text, crafting' },
  { name: 'SkillLineAbility', required: true, fields: 14, use: 'crafting professions' },
  { name: 'SpellItemEnchantment', required: true, fields: 38, use: 'socket bonuses, random enchants' },
  { name: 'ItemRandomProperties', required: true, fields: 24, use: 'random enchant rolls (crafted gear)' },
  { name: 'ItemSet', required: true, fields: 53, use: 'set bonuses' },
  { name: 'ItemRandomSuffix', required: false, fields: 29, use: 'random suffix rolls' },
  { name: 'RandPropPoints', required: false, fields: 16, use: 'random suffix stat values' },
  { name: 'SpellDuration', required: false, fields: 4, use: 'durations in spell text' },
  { name: 'SpellRadius', required: false, fields: 4, use: 'radii in spell text' },
  { name: 'ChrClasses', required: false, fields: 60, use: 'class picker (planner)' },
  { name: 'ChrRaces', required: false, fields: 69, use: 'race picker (planner)' },
  { name: 'Talent', required: false, fields: 23, use: 'talents (phase 4)' },
  { name: 'TalentTab', required: false, fields: 15, use: 'talent trees (phase 4)' },
  { name: 'gtCombatRatings', required: false, fields: 1, use: 'rating conversions (planner)' },
  { name: 'gtOCTClassCombatRatingScalar', required: false, fields: 2, use: 'rating conversions (planner)' },
]

const { values: args } = parseArgs({ options: { dir: { type: 'string', default: 'data/dbc' } } })
const dir = args.dir!

let problems = 0
for (const f of FILES) {
  const path = join(dir, `${f.name}.dbc`)
  const label = `${f.name}.dbc`.padEnd(36)
  if (!existsSync(path)) {
    if (f.required) problems++
    console.log(`${f.required ? 'MISSING ' : 'optional'}  ${label} ${f.use}`)
    continue
  }
  try {
    const dbc = DbcFile.read(path)
    const ok = dbc.fields === f.fields
    if (!ok) problems++
    console.log(
      `${ok ? 'ok      ' : 'BAD     '}  ${label} ${dbc.records} records` +
        (ok ? '' : `, ${dbc.fields} fields (expected ${f.fields}): wrong client version?`),
    )
  } catch (err) {
    problems++
    console.log(`BAD       ${label} ${err instanceof Error ? err.message : err}`)
  }
}
console.log(problems ? `\n${problems} problem(s). Required files must be present and valid.` : '\nAll required files are present and valid.')
process.exit(problems ? 1 : 0)
