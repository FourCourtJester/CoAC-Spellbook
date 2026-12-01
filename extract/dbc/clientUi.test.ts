import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { classIconToken, parseClassColors } from './clientUi.ts'
import { extractDbcFromClient } from './extractFromClient.ts'
import { buildMpq } from './testMpq.ts'

describe('parseClassColors', () => {
  it('reads both table forms, preferring a CLASS_COLORS table', () => {
    const colors = parseClassColors([
      { name: 'Other.lua', text: 'X = { ["BARBARIAN"] = { r = 0, g = 0, b = 0 } }' },
      {
        name: 'Colors.lua',
        text: 'RAID_CLASS_COLORS = { ["BARBARIAN"] = { r = 0.5, g = 0.25, b = 1, colorStr = "ff8040ff" }, ["TINKER"] = CreateColor(1, 0.5, 0) }',
      },
    ])
    expect(colors).toEqual({ BARBARIAN: '#8040ff', TINKER: '#ff8000' })
  })

  it('matches icon names to class tokens', () => {
    expect(classIconToken('ClassIcon_WitchDoctor')).toBe('WITCHDOCTOR')
    expect(classIconToken('ClassIcon_Knight_of_Xoroth')).toBe('KNIGHTOFXOROTH')
  })
})

describe('client UI scan', () => {
  it('finds class colours and icons in the archives', async () => {
    const root = mkdtempSync(join(tmpdir(), 'coa-ui-'))
    mkdirSync(join(root, 'Data'))
    const files = {
      'Interface\\FrameXML\\Colors.lua': 'RAID_CLASS_COLORS = { ["BARBARIAN"] = { r = 0.5, g = 0.25, b = 1 } }',
      'Interface\\Icons\\ClassIcon_Barbarian.blp': 'x',
    }
    writeFileSync(join(root, 'Data', 'patch-Z.MPQ'), buildMpq({ ...files, '(listfile)': Object.keys(files).join('\r\n') }))
    const out = mkdtempSync(join(tmpdir(), 'coa-ui-out-'))
    const result = await extractDbcFromClient(root, out, [])
    expect(result.ui).toEqual({ classColors: { BARBARIAN: '#8040ff' }, classIcons: { BARBARIAN: 'ClassIcon_Barbarian' } })
    expect(JSON.parse(readFileSync(join(out, 'client-ui.json'), 'utf8'))).toEqual(result.ui)
  })
})
