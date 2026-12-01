import { describe, expect, it } from 'vitest'
import { parseColorCodes, splitDescription, stripColorCodes } from './gameText.ts'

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
