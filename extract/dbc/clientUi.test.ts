import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { classIconToken, parseClassColors, parseTooltipStrings } from './clientUi.ts'
import { extractDbcFromClient } from './extractFromClient.ts'
import { buildMpq } from './testMpq.ts'

describe('parseTooltipStrings', () => {
  it('keeps stat tooltip strings by name, and other lines about hit with where they are', () => {
    const { tooltipStrings, tooltipSnippets } = parseTooltipStrings([
      {
        name: 'Interface\\FrameXML\\GlobalStrings.lua',
        text: [
          'CR_HIT_MELEE_TOOLTIP = "Increases your melee chance to hit a target of level %d by %.2f%%.";',
          'OKAY = "Okay";',
          'DEFENSE_TOOLTIP = "Defense Rating %d\\nIncreases defense by %.2f";',
        ].join('\n'),
      },
      { name: 'Interface\\AddOns\\Sheet.lua', text: 'local x = 1\n  tip:AddLine(format("%.2f%% chance to hit is required to never miss a raid boss.", cap))' },
    ])
    expect(tooltipStrings).toEqual({
      CR_HIT_MELEE_TOOLTIP: 'Increases your melee chance to hit a target of level %d by %.2f%%.',
      DEFENSE_TOOLTIP: 'Defense Rating %d\nIncreases defense by %.2f',
    })
    expect(
      parseTooltipStrings([{ name: 'Constants.lua', text: '-- Hit Caps\nHIT_CAPS = {\n  melee = 8,\n}' }]).tooltipSnippets,
    ).toEqual(['Constants.lua:1: -- Hit Caps', 'Constants.lua:2: HIT_CAPS = {', 'Constants.lua:3: melee = 8,', 'Constants.lua:4: }'])
    expect(tooltipSnippets).toEqual([
      'Interface\\AddOns\\Sheet.lua:2: tip:AddLine(format("%.2f%% chance to hit is required to never miss a raid boss.", cap))',
    ])
  })
})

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
    expect(result.ui).toEqual({
      classColors: { BARBARIAN: '#8040ff' },
      classIcons: { BARBARIAN: 'ClassIcon_Barbarian' },
      tooltipStrings: {},
      tooltipSnippets: [],
    })
    expect(JSON.parse(readFileSync(join(out, 'client-ui.json'), 'utf8'))).toEqual(result.ui)
  })
})
