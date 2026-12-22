import { describe, expect, it } from 'vitest'
import { looksUnquoted, toLocalPath } from './paths.ts'

describe('toLocalPath', () => {
  it('converts Windows paths for WSL', () => {
    expect(toLocalPath('C:\\Conquest of Azeroth\\ConquestOfAzerothGame', 'linux')).toBe(
      '/mnt/c/Conquest of Azeroth/ConquestOfAzerothGame',
    )
    expect(toLocalPath('d:/Games/CoA/', 'linux')).toBe('/mnt/d/Games/CoA')
    expect(toLocalPath('"C:\\Games\\CoA\\"', 'linux')).toBe('/mnt/c/Games/CoA')
    expect(toLocalPath('C:\\', 'linux')).toBe('/mnt/c')
  })

  it('leaves Linux paths alone, and Windows paths on Windows', () => {
    expect(toLocalPath('/mnt/c/Games/CoA', 'linux')).toBe('/mnt/c/Games/CoA')
    expect(toLocalPath('C:\\Games\\CoA', 'win32')).toBe('C:\\Games\\CoA')
  })
})

describe('looksUnquoted', () => {
  it('spots a path whose backslashes the shell removed', () => {
    expect(looksUnquoted('C:Conquest')).toBe(true)
    expect(looksUnquoted('C:\\Conquest')).toBe(false)
    expect(looksUnquoted('/mnt/c/Conquest')).toBe(false)
  })
})
