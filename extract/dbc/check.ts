import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { DbcFile } from '../extract/dbc.ts'
import { DBC_FILES } from './files.ts'

/** Prints the state of every DBC file in `dir`. Returns true when all required files are valid. */
export function checkDbcFolder(dir: string): boolean {
  let problems = 0
  for (const f of DBC_FILES) {
    const path = join(dir, `${f.name}.dbc`)
    const label = `${f.name}.dbc`.padEnd(36)
    if (!existsSync(path)) {
      if (f.required) problems++
      console.log(`${f.required ? 'MISSING ' : 'optional'}  ${label} ${f.use}`)
      continue
    }
    try {
      const dbc = DbcFile.read(path)
      const ok = f.atLeast ? dbc.fields >= f.fields : dbc.fields === f.fields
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
  console.log(
    problems ? `\n${problems} problem(s). Required files must be present and valid.` : '\nAll required files are present and valid.',
  )
  return problems === 0
}
