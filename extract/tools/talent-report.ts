/**
 * Writes reports/talent-conditionals.md from the extracted data (data/items.json), without a
 * full data update: `npm run data:talent-report`.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import type { ItemDataFile } from '../../schema/schema.ts'
import { talentConditionalsReport } from '../talentReport.ts'

const file = JSON.parse(readFileSync(process.argv[2] ?? 'data/items.json', 'utf8')) as ItemDataFile
mkdirSync('reports', { recursive: true })
writeFileSync('reports/talent-conditionals.md', talentConditionalsReport(file.characters?.classes ?? []))
console.log('Wrote reports/talent-conditionals.md')
