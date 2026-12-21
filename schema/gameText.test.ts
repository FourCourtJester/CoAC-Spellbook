import { describe, expect, it } from 'vitest'
import { parseColorCodes, splitDescription, stripColorCodes, stripSpellTags } from './gameText.ts'

describe('parseColorCodes', () => {
  it('splits coloured and plain text', () => {
    expect(parseColorCodes('a |cFFCC0000red|r b')).toEqual([
      { text: 'a ' },
      { text: 'red', color: '#cc0000' },
      { text: ' b' },
    ])
  })

  it('handles an unterminated colour and plain text', () => {
    expect(parseColorCodes('|cff00ff00green')).toEqual([{ text: 'green', color: '#00ff00' }])
    expect(stripColorCodes('plain')).toBe('plain')
  })

  it('reads colour codes in either case', () => {
    expect(parseColorCodes('|CFFFFFFFFwhite|R')).toEqual([{ text: 'white', color: '#ffffff' }])
  })
})

describe('stripSpellTags', () => {
  it('keeps the text a player sees and drops the markup around it', () => {
    // A choice by known spell: the last branch is what a player without it reads.
    expect(stripSpellTags('Deals $?s12345[more][less] damage.')).toBe('Deals less damage.')
    expect(stripSpellTags('Heals $?!a1[x]?s2[y][z] health.')).toBe('Heals z health.')
    expect(stripSpellTags('Your $?s707615|s560020[][Call Lightning] strikes.')).toBe('Your Call Lightning strikes.')
    expect(stripSpellTags('Send Nanobots$?s705804:[ and more][] to an ally.$??te(60,68)[][ Not on high items.]')).toBe(
      'Send Nanobots to an ally. Not on high items.',
    )
    expect(stripSpellTags('Grants @s:555:1@ armor.')).toBe('Grants armor.')
    expect(stripSpellTags('Coats a weapon.@ext:@s:7:0@~@s:7:-1@:ext@@s:8@@s:9:@')).toBe('Coats a weapon.')
    expect(stripSpellTags('@ext:Extra detail:ext@')).toBe('Extra detail')
    expect(stripSpellTags('Plain text.')).toBe('Plain text.')
  })
})

describe('splitDescription', () => {
  it('separates the CoAC category tag from flavour text', () => {
    expect(splitDescription('@Worldforged@For cutting down trees!')).toEqual({
      tag: { text: 'Worldforged' },
      text: 'For cutting down trees!',
    })
    expect(splitDescription('@|cFFCC0000Sanguine|r@')).toEqual({ tag: { text: 'Sanguine', color: '#cc0000' }, text: '' })
  })

  it('leaves ordinary descriptions alone', () => {
    expect(splitDescription('Property of the Defias.')).toEqual({ text: 'Property of the Defias.' })
  })
})
