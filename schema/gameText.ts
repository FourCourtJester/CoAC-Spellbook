/**
 * Game client text markup: colour codes (|cAARRGGBB text |r) and CoAC's category tag, which item
 * descriptions start with ("@Worldforged@", "@|cFFCC0000Sanguine|r@Flavour text").
 */

export interface TextSegment {
  text: string
  /** CSS colour (#rrggbb), when the text is coloured. */
  color?: string
}

/** Splits text with |c colour codes (either case: CoAC's text has both) into plain and coloured segments. */
export function parseColorCodes(text: string): TextSegment[] {
  const segments: TextSegment[] = []
  const re = /\|c[0-9a-fA-F]{2}([0-9a-fA-F]{6})(.*?)(?:\|r|$)/gis
  let last = 0
  for (const m of text.matchAll(re)) {
    if (m.index > last) segments.push({ text: text.slice(last, m.index) })
    if (m[2]) segments.push({ text: m[2], color: `#${m[1]!.toLowerCase()}` })
    last = m.index + m[0].length
  }
  if (last < text.length) segments.push({ text: text.slice(last) })
  return segments
}

/**
 * Between a spell's text and the text of a spell it links (`@s:503719:0@`), which the game draws
 * as a second tooltip below its own; the planner draws a rule there.
 */
export const SECTION_BREAK = '\n---\n'

/**
 * Removes the spell text markup the client works out itself: a condition on a known spell
 * (`$?s123[if known][otherwise]`, `$?s1|s2[…][…]`, read as not known, since the planner can't tell), a link to
 * another spell's tooltip (`@s:123:0@`, `~` joining two; extraction appends their text), and the
 * extended tooltip (`@ext:text:ext@`, kept as text).
 */
export function stripSpellTags(text: string): string {
  return text
    .replace(/\$\?[^[\]$\s]*\[[^\]]*\](?:\?[^[\]$\s]*\[[^\]]*\])*\[([^\]]*)\]/g, '$1')
    .replace(/@s:[^@]*@(?:~@s:[^@]*@)*/g, '')
    .replace(/@ext:(.*?):ext@/gs, '$1')
    .replace(/[ \t]{2,}/g, ' ')
    .trim()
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
