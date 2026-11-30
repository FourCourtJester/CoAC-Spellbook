/**
 * Checks the client DBC files in data/dbc: which are present, whether each is a valid WDBC file
 * with the expected layout, and which optional ones would fill remaining gaps.
 *
 *   npm run data:check-dbc [-- --dir data/dbc]
 */
import { parseArgs } from 'node:util'
import { checkDbcFolder } from './dbc/check.ts'

const { values: args } = parseArgs({ options: { dir: { type: 'string', default: 'data/dbc' } } })
process.exit(checkDbcFolder(args.dir!) ? 0 : 1)
