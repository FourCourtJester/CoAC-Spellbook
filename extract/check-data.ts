/**
 * Checks the committed data against the schema, and that no local or client file is tracked.
 * CI runs it on every push; run it yourself after an update.
 *
 *   npm run data:check [-- --data data --icons icons]
 */
import { execFileSync } from 'node:child_process'
import { parseArgs } from 'node:util'
import { checkData, forbiddenFiles } from './checkData.ts'

const { values: args } = parseArgs({
  options: {
    data: { type: 'string', default: 'data' },
    icons: { type: 'string', default: 'icons' },
  },
})

const { errors, warnings } = checkData(args.data!, args.icons!)
const tracked = execFileSync('git', ['ls-files', '-z'], { encoding: 'utf8' }).split('\0').filter(Boolean)
errors.push(...forbiddenFiles(tracked))

// In GitHub Actions, ::error:: and ::warning:: lines show up on the run's summary.
const ci = process.env.GITHUB_ACTIONS === 'true'
for (const w of warnings) console.warn(ci ? `::warning::${w}` : `Warning: ${w}`)
for (const e of errors) console.error(ci ? `::error::${e}` : `Error: ${e}`)
if (errors.length) process.exit(1)
console.log('The data matches the schema.')
