import { describe, expect, it } from 'vitest'
import { orderArchives } from './archives.ts'

describe('orderArchives', () => {
  it('orders base, locale, Blizzard and custom patches, lowest priority first', () => {
    const result = orderArchives({
      files: [
        'patch-Z.MPQ', 'patch-4.MPQ', 'patch.MPQ', 'lichking.MPQ', 'common.MPQ', 'expansion.MPQ', 'patch-2.MPQ',
        'patch-a.mpq', 'enUS/locale-enUS.MPQ', 'enUS/patch-enUS.MPQ', 'enUS/patch-enUS-5.MPQ', 'Cache/readme.txt',
        'backup.MPQ',
      ],
    })
    expect(result.locale).toBe('enUS')
    expect(result.order).toEqual([
      'common.MPQ', 'expansion.MPQ', 'lichking.MPQ', 'enUS/locale-enUS.MPQ', 'patch.MPQ', 'patch-2.MPQ',
      'enUS/patch-enUS.MPQ', 'patch-4.MPQ', 'patch-a.mpq', 'patch-Z.MPQ', 'enUS/patch-enUS-5.MPQ',
    ])
    expect(result.unrecognised).toEqual(['backup.MPQ'])
  })

  it('loads longer-named custom patches after the one-letter ones, in name order', () => {
    const result = orderArchives({
      files: ['patch-ZZ.MPQ', 'patch-T.MPQ', 'patch-zg.mpq', 'patch-Z.MPQ', 'patch-AB.MPQ', 'enUS/patch-enUS-ZG.MPQ', 'enUS/locale-enUS.MPQ', 'area-52/patch-D.MPQ'],
    })
    expect(result.order).toEqual([
      'enUS/locale-enUS.MPQ', 'patch-T.MPQ', 'patch-Z.MPQ', 'patch-AB.MPQ', 'patch-zg.mpq', 'patch-ZZ.MPQ', 'enUS/patch-enUS-ZG.MPQ',
    ])
    expect(result.unrecognised).toEqual(['area-52/patch-D.MPQ'])
  })
})
