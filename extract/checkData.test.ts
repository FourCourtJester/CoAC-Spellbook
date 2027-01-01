import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { AURA_SCHEMA_VERSION } from '../schema/auraSchema.ts'
import { SCHEMA_VERSION } from '../schema/schema.ts'
import { SPELL_SCHEMA_VERSION } from '../schema/spellSchema.ts'
import { checkData, forbiddenFiles } from './checkData.ts'

const dataVersion = '0123456789abcdef'

/** Writes a small, valid data folder, with `change` applied to each file before it's written. */
function fixture(change: (files: Record<string, Record<string, unknown>>) => void = () => {}) {
  const root = mkdtempSync(join(tmpdir(), 'check-data-'))
  const files: Record<string, Record<string, unknown>> = {
    'manifest.json': {
      schemaVersion: SCHEMA_VERSION,
      dataVersion,
      release: '2026-12-20+1',
      files: { items: 'items.json', spells: 'spells.json', auras: 'auras.json' },
      counts: { items: 2, enchants: 0, consumables: 0 },
    },
    'items.json': {
      schemaVersion: SCHEMA_VERSION,
      dataVersion,
      release: '2026-12-20+1',
      items: [
        { id: 1, name: 'Sword', icon: 'INV_Sword_01' },
        { id: 2, name: 'Shield' },
      ],
      enchants: [],
      consumables: [],
    },
    'spells.json': { schemaVersion: SPELL_SCHEMA_VERSION, dataVersion, release: '2026-12-20+1', spells: {} },
    'auras.json': { schemaVersion: AURA_SCHEMA_VERSION, dataVersion, release: '2026-12-20+1', groups: {} },
  }
  change(files)
  mkdirSync(join(root, 'data'))
  mkdirSync(join(root, 'icons'))
  for (const [name, body] of Object.entries(files)) writeFileSync(join(root, 'data', name), JSON.stringify(body))
  writeFileSync(join(root, 'icons', 'inv_sword_01.png'), '')
  return checkData(join(root, 'data'), join(root, 'icons'))
}

describe('checkData', () => {
  it('passes matching files', () => {
    expect(fixture()).toEqual({ errors: [], warnings: [] })
  })

  it('catches a file left on another schema version', () => {
    const { errors } = fixture((f) => (f['spells.json']!.schemaVersion = SPELL_SCHEMA_VERSION + 1))
    expect(errors).toEqual([expect.stringContaining('spells.json: schemaVersion')])
  })

  it("catches the client's placeholder in a text, but not the spell called that", () => {
    const text = 'UPDATE YOUR CLIENT!'
    expect(fixture((f) => (f['spells.json']!.spells = { 1: { spellName: text, text } })).errors).toEqual([])
    const { errors } = fixture((f) => {
      f['spells.json']!.spells = { 5: { spellName: 'Cuckoo', toolTip: text }, 6: { spellName: 'Rend' } }
      f['auras.json']!.auras = [{ id: 5, text }]
    })
    expect(errors).toEqual([expect.stringContaining('1 spells say'), expect.stringContaining('auras.json: a text says')])
  })

  it('catches files from different runs', () => {
    const { errors } = fixture((f) => (f['auras.json']!.dataVersion = 'fedcba9876543210'))
    expect(errors).toEqual([expect.stringContaining('auras.json: dataVersion')])
  })

  describe('with a preview', () => {
    const withPreview = (change: (preview: Record<string, unknown>) => void = () => {}) =>
      fixture((f) => {
        ;(f['manifest.json']!.files as Record<string, string>).preview = 'preview.json'
        f['items.json']!.phase = 2
        const preview = {
          schemaVersion: SCHEMA_VERSION, dataVersion, release: '2026-12-20+1', phase: 3,
          items: [{ id: 3, name: 'Idol', icon: 'INV_Sword_01' }], enchants: [], consumables: [],
        }
        change(preview)
        f['preview.json'] = preview
      })

    it('passes one that adds to the live data', () => {
      expect(withPreview()).toEqual({ errors: [], warnings: [] })
    })

    it('catches an item that is live already, and a phase that is', () => {
      const { errors } = withPreview((p) => {
        p.phase = 2
        p.items = [{ id: 1, name: 'Sword' }]
      })
      expect(errors).toEqual([expect.stringContaining('phase 2 is live'), expect.stringContaining('1 items are live already: 1')])
    })

    it('catches one left behind that the manifest no longer lists', () => {
      const { errors } = fixture((f) => (f['preview.json'] = { items: [] }))
      expect(errors).toEqual([expect.stringContaining("doesn't list it")])
    })
  })

  it('catches a listed file that is missing, and wrong counts', () => {
    const { errors } = fixture((f) => {
      const manifest = f['manifest.json']!
      manifest.files = { items: 'items.json', spells: 'gone.json' }
      manifest.counts = { items: 3, enchants: 0, consumables: 0 }
    })
    expect(errors).toEqual([expect.stringContaining('counts 3 items'), expect.stringContaining('gone.json')])
  })

  it('catches repeated item ids', () => {
    const { errors } = fixture((f) => (f['items.json']!.items = [{ id: 1, name: 'A' }, { id: 1, name: 'B' }]))
    expect(errors).toEqual([expect.stringContaining('item 1 appears twice')])
  })

  it('warns about item icons that were not exported', () => {
    const { errors, warnings } = fixture((f) => ((f['items.json']!.items as object[])[1] = { id: 2, name: 'Shield', icon: 'INV_Shield_01' }))
    expect(errors).toEqual([])
    expect(warnings).toEqual([expect.stringContaining('INV_Shield_01')])
  })
})

describe('forbiddenFiles', () => {
  it('flags local and client files only', () => {
    const tracked = ['data/items.json', 'icons/inv_sword_01.png', 'work/local.json', 'Spell.dbc', 'reports/role-textures/a.png', 'data/coa-world.zip', 'extract/probe.ts']
    expect(forbiddenFiles(tracked).map((e) => e.split(' ')[0])).toEqual(['work/local.json', 'Spell.dbc', 'reports/role-textures/a.png', 'data/coa-world.zip'])
  })
})
