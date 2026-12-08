import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { extractDbcFromClient } from './extractFromClient.ts'
import { buildMpq } from './testMpq.ts'

function fakeClient(): string {
  const root = mkdtempSync(join(tmpdir(), 'coa-client-'))
  const data = join(root, 'Data')
  mkdirSync(join(data, 'enUS'), { recursive: true })
  writeFileSync(join(data, 'common.MPQ'), buildMpq({ 'DBFilesClient\\Spell.dbc': 'base spell', 'Interface\\x.txt': 'x' }))
  writeFileSync(
    join(data, 'enUS', 'locale-enUS.MPQ'),
    buildMpq({ 'DBFilesClient\\Spell.dbc': 'locale spell', 'DBFilesClient\\ItemSet.dbc': 'locale set' }),
  )
  // CoAC's custom patch overrides Spell.dbc but not ItemSet.dbc.
  writeFileSync(join(data, 'patch-Z.MPQ'), buildMpq({ 'DBFilesClient\\Spell.dbc': 'coa spell' }))
  // Another realm's patch in a subfolder, which the load order skips, holding one of the files.
  mkdirSync(join(data, 'area-52'))
  writeFileSync(join(data, 'area-52', 'patch-D.MPQ'), buildMpq({ 'DBFilesClient\\ItemSet.dbc': 'other set', 'x.txt': 'x' }))
  return root
}

describe('extractDbcFromClient', () => {
  it('takes each file from the highest-priority archive that has it', async () => {
    const out = mkdtempSync(join(tmpdir(), 'coa-dbc-'))
    const result = await extractDbcFromClient(fakeClient(), out, ['Spell', 'ItemSet', 'TalentTab'])
    expect(result.locale).toBe('enUS')
    expect(result.archives).toEqual(['common.MPQ', 'enUS/locale-enUS.MPQ', 'patch-Z.MPQ'])
    expect(result.files).toEqual([
      { name: 'Spell', archive: 'patch-Z.MPQ', bytes: 9 },
      { name: 'ItemSet', archive: 'enUS/locale-enUS.MPQ', bytes: 10 },
      { name: 'TalentTab' },
    ])
    expect(readFileSync(join(out, 'Spell.dbc'), 'utf8')).toBe('coa spell')
    expect(readFileSync(join(out, 'ItemSet.dbc'), 'utf8')).toBe('locale set')
    expect(result.unrecognised).toEqual(['area-52/patch-D.MPQ'])
    expect(result.alsoIn).toEqual([{ archive: 'area-52/patch-D.MPQ', files: ['ItemSet.dbc'] }])
  })

  it('accepts the Data folder directly', async () => {
    const out = mkdtempSync(join(tmpdir(), 'coa-dbc-'))
    const result = await extractDbcFromClient(join(fakeClient(), 'Data'), out, ['Spell'])
    expect(result.files[0]?.archive).toBe('patch-Z.MPQ')
  })
})
