/**
 * Game client text markup: colour codes (|cAARRGGBB text |r) and CoAC's category tag, which item
 * descriptions start with ("@Worldforged@", "@|cFFCC0000Sanguine|r@Flavour text").
 */

export interface TextSegment {
  text: string
  /** CSS colour (#rrggbb), when the text is coloured. */
  color?: string
}

/** Splits text with |c colour codes into plain and coloured segments. */
export function parseColorCodes(text: string): TextSegment[] {
  const segments: TextSegment[] = []
  const re = /\|c[0-9a-fA-F]{2}([0-9a-fA-F]{6})(.*?)(?:\|r|$)/gs
  let last = 0
  for (const m of text.matchAll(re)) {
    if (m.index > last) segments.push({ text: text.slice(last, m.index) })
    if (m[2]) segments.push({ text: m[2], color: `#${m[1]!.toLowerCase()}` })
    last = m.index + m[0].length
  }
  if (last < text.length) segments.push({ text: text.slice(last) })
  return segments
}

/** Removes colour codes, leaving the text. */
export function stripColorCodes(text: string): string {
  return parseColorCodes(text)
    .map((s) => s.text)
    .join('')
}

export interface ItemTag {
  text: string
  color?: string
}

/** Splits a CoAC item description into its category tag and the remaining flavour text. */
export function splitDescription(description: string): { tag?: ItemTag; text: string } {
  const m = /^@(.+?)@(.*)$/s.exec(description)
  if (!m) return { text: description }
  const segments = parseColorCodes(m[1]!)
  const color = segments.find((s) => s.color)?.color
  return {
    tag: { text: segments.map((s) => s.text).join('').trim(), ...(color && { color }) },
    text: m[2]!.trim(),
  }
}
