import { describe, expect, it } from 'vitest'
import { releaseFor } from './release.ts'

describe('releaseFor', () => {
  it('starts a new live tag at 1', () => {
    expect(releaseFor('live-2026-11-28', 'aaaa')).toBe('2026-11-28+1')
    expect(releaseFor('live-2026-12-05', 'bbbb', { dataVersion: 'aaaa', release: '2026-11-28+3', source: { serverTag: 'live-2026-11-28' } })).toBe('2026-12-05+1')
  })

  it('keeps the release when the tag and data are the same', () => {
    const previous = { dataVersion: 'aaaa', release: '2026-11-28+2', source: { serverTag: 'live-2026-11-28' } }
    expect(releaseFor('live-2026-11-28', 'aaaa', previous)).toBe('2026-11-28+2')
  })

  it('counts up when the data changes on the same tag', () => {
    const previous = { dataVersion: 'aaaa', release: '2026-11-28+2', source: { serverTag: 'live-2026-11-28' } }
    expect(releaseFor('live-2026-11-28', 'bbbb', previous)).toBe('2026-11-28+3')
  })

  it('takes a second release the same day', () => {
    expect(releaseFor('live-2026-11-28.2', 'aaaa', { dataVersion: 'aaaa', release: '2026-11-28+1', source: { serverTag: 'live-2026-11-28' } })).toBe(
      '2026-11-28.2+1',
    )
  })

  it('has none without a live tag', () => {
    expect(releaseFor(undefined, 'aaaa')).toBeUndefined()
    expect(releaseFor('main', 'aaaa')).toBeUndefined()
  })
})
