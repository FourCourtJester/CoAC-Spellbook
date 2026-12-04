/**
 * A report of the talents that count only some of the time (a buff the character casts, the buff a
 * proc gives, a bonus in a form, a debuff on enemies), by class and tree, so they can be checked by
 * hand. It also lists talents whose text reads like a temporary effect but which were found to do
 * nothing conditional: those are the ones a hand-kept list per spec would have to add.
 */
import type { ClassInfo, TalentEffect, TalentInfo } from '../../src/data/schema.ts'

const KINDS: Partial<Record<NonNullable<TalentEffect['notCounted']>, string>> = {
  active: 'Cast',
  proc: 'Proc',
  form: 'In a form',
}

/** Text that reads like an effect lasting a while or happening on a chance. */
const TEMPORARY =
  /\bfor (the next )?\d+(\.\d+)? ?(sec|min)|\bstacks? up to\b|\bup to \d+ times\b|% chance (to|on|when)\b|\bafter (you|being)\b|\bwhen you\b|\bwhile (you|in (?!combat)|active|shapeshifted)/i

/**
 * A stat the planner counts, raised for the character ("increases your critical strike chance",
 * "grants you 5% increased armor penetration"): text naming none is left out of "Worth a look".
 */
const STAT =
  /\b(increas\w*|grant\w*|gain\w*)\b[^.]{0,60}\b(critical strike (chance|rating)|chance to (hit|critically strike|dodge|parry|block)|(melee|ranged|spell|attack|casting) (speed|haste)|haste|hit (chance|rating)|attack power|spell power|spell damage|strength|agility|stamina|intellect|spirit|all (primary )?(attributes|stats)|armor|dodge|parry|block (chance|value|rating)|expertise|armor penetration|mana regeneration|maximum (health|mana))\b/i

/** One effect, as "+15 parry", "+10% strength", "+75% of strength as attackPower". */
export function effectText(e: TalentEffect): string {
  const sign = e.value < 0 ? '' : '+'
  if (e.from) return `${sign}${e.value}% of ${e.from} as ${e.target}`
  return `${sign}${e.value}${e.percent ? '%' : ''} ${e.target}`
}

/** What makes a talent's effects conditional, as the planner's tags show it. */
function kinds(effects: TalentEffect[]): string[] {
  const out = new Set<string>()
  for (const e of effects) {
    const kind = e.notCounted && KINDS[e.notCounted]
    if (kind) out.add(e.stacks ? `${kind}, ${e.stacks} stacks` : kind)
    if (e.debuff) out.add('Debuff')
  }
  return [...out]
}

/** Text for a table cell or a list line: without the game's colour codes, on one line. */
const cell = (s: string): string =>
  s.replace(/\|c[0-9a-f]{8}|\|r/gi, '').replace(/\|/g, '\\|').replace(/\s+/g, ' ').trim()

/** The report, as markdown. */
export function talentConditionalsReport(classes: ClassInfo[]): string {
  const lines = [
    '# Conditional talents',
    '',
    'Written by the data update. Talents that count only while the player switches them on under',
    'Conditionals (cast, proc at its most stacks, in a form) or keeps their debuff up, at their',
    'top rank, by class and tree. "Worth a look" lists talents whose text reads like a temporary',
    'effect but which were found to do nothing conditional.',
    '',
  ]
  let found = 0
  let review = 0
  for (const cls of classes) {
    const talents = cls.talents ?? []
    if (!talents.length) continue
    const trees: [string, TalentInfo[]][] = [
      ['Class tree', talents.filter((t) => t.spec === undefined)],
      ...(cls.specs ?? []).map((s): [string, TalentInfo[]] => [s.name, talents.filter((t) => t.spec === s.id)]),
    ]
    const section: string[] = []
    for (const [tree, list] of trees) {
      const rows: string[] = []
      const unsure: string[] = []
      for (const t of list) {
        const top = t.ranks[t.ranks.length - 1]
        if (!top) continue
        const tags = kinds(top.effects)
        if (tags.length) {
          found++
          const shown = top.effects.filter((e) => (e.notCounted && KINDS[e.notCounted]) || e.debuff)
          rows.push(`| ${cell(t.name)} | ${t.ranks.length} | ${tags.join('; ')} | ${shown.map(effectText).join(', ')} |`)
        } else if (TEMPORARY.test(top.text) && STAT.test(top.text)) {
          review++
          unsure.push(`- ${t.name} (${t.id}): ${cell(top.text)}`)
        }
      }
      if (!rows.length && !unsure.length) continue
      section.push(`### ${tree}`, '')
      if (rows.length) section.push('| Talent | Ranks | Kind | Top rank |', '| --- | --- | --- | --- |', ...rows, '')
      if (unsure.length) section.push('Worth a look:', '', ...unsure, '')
    }
    if (section.length) lines.push(`## ${cls.name}`, '', ...section)
  }
  lines.splice(7, 0, `${found} conditional talents; ${review} worth a look.`, '')
  return lines.join('\n')
}
