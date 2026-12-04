/**
 * Writes reports/talent-conditionals.md from the extracted data (public/data/items.json), without a
 * full data update: `npm run data:talent-report`.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import type { ItemDataFile } from '../src/data/schema.ts'
import { talentConditionalsReport } from './extract/talentReport.ts'

const file = JSON.parse(readFileSync(process.argv[2] ?? 'public/data/items.json', 'utf8')) as ItemDataFile
mkdirSync('reports', { recursive: true })
writeFileSync('reports/talent-conditionals.md', talentConditionalsReport(file.characters?.classes ?? []))
console.log('Wrote reports/talent-conditionals.md')
