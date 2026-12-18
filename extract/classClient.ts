import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { CritCurve, RatingKind, SpecInfo, SpecRole } from '../../src/data/schema.ts'
import { DbcFile } from './dbc.ts'

/** ChrClasses.dbc: ID, and the class token ("BARBARIAN") the specs and colours use. */
const CLASS = { id: 0, token: 55 } as const
/**
 * ChrSpecs.dbc (CoAC's client): ID, class token, spec token, icon, primary stat, power, name, description, and
 * the spec's order within its class.
 */
const SPEC = { id: 0, classToken: 1, token: 2, icon: 3, primaryStat: 8, power: 18, name: 29, description: 46, order: 63 } as const
/**
 * ChrSpecs.dbc's role flags: melee, ranged and caster damage, tank, healer and support. A support
 * spec is flagged for damage too (except Grovekeeper), and none is both a tank and a healer.
 */
const ROLE_FLAGS = { melee: 11, ranged: 12, caster: 13, tank: 14, healer: 15, support: 16 } as const

/** A spec's role from its flags: support, tank or healer if flagged, else damage if any damage flag is set. */
export function specRole(flags: Partial<Record<keyof typeof ROLE_FLAGS, boolean>>): SpecRole | undefined {
  if (flags.support) return 'support'
  if (flags.tank) return 'tank'
  if (flags.healer) return 'healer'
  if (flags.melee || flags.ranged || flags.caster) return 'damage'
  return undefined
}

/** The server's CombatRating index of each rating (SharedDefines.h); resilience is CR_CRIT_TAKEN_MELEE. */
export const COMBAT_RATINGS: Record<RatingKind, number> = {
  defense: 1,
  dodge: 2,
  parry: 3,
  block: 4,
  hitMelee: 5,
  hitRanged: 6,
  hitSpell: 7,
  critMelee: 8,
  critRanged: 9,
  critSpell: 10,
  resilience: 14,
  hasteMelee: 17,
  hasteRanged: 18,
  hasteSpell: 19,
  expertise: 23,
  armorPenetration: 24,
}
/** gtCombatRatings holds 100 levels per rating; gtOCTClassCombatRatingScalar 32 ratings per class. */
const GT_MAX_LEVEL = 100
const GT_MAX_RATING = 32

export interface ClassClientInfo {
  /** Class token by class ID. */
  tokens: Map<number, string>
  /** Specs by class token, in the game's order. */
  specs: Map<string, SpecInfo[]>
  colors: Record<string, string>
  icons: Record<string, string>
  /**
   * Rating for 1% for a class at a level, as the server works it out (Player::GetRatingMultiplier):
   * the level's gtCombatRatings value over the class's scalar. Undefined without the files.
   */
  ratings?: (classId: number, level: number) => Partial<Record<RatingKind, number>>
  /**
   * Crit chance from agility and from intellect for a class at a level, as the server works it out
   * (Player::GetMeleeCritFromAgility, GetSpellCritFromIntellect). Undefined without the files.
   */
  crit?: (classId: number, level: number) => { melee?: CritCurve; spell?: CritCurve }
  /**
   * Mana per second per point of Spirit, before the square root of Intellect, for a class at a level
   * (gtRegenMPPerSpt, Player::UpdateManaRegen). Undefined without the file or the row.
   */
  regen?: (classId: number, level: number) => number | undefined
}

/** Reads what the client says about classes: tokens, specs, colours and icons. Missing files give empty maps. */
export function readClassClientInfo(dbcDir: string): ClassClientInfo {
  const tokens = new Map<number, string>()
  const specs = new Map<string, SpecInfo[]>()
  const classes = join(dbcDir, 'ChrClasses.dbc')
  if (existsSync(classes)) {
    const d = DbcFile.read(classes)
    for (let r = 0; r < d.records; r++) tokens.set(d.uint(r, CLASS.id), d.string(r, CLASS.token))
  }
  const specFile = join(dbcDir, 'ChrSpecs.dbc')
  if (existsSync(specFile)) {
    const d = DbcFile.read(specFile)
    const ordered: { token: string; order: number; spec: SpecInfo }[] = []
    for (let r = 0; r < d.records; r++) {
      const name = d.string(r, SPEC.name)
      if (!name) continue
      const icon = d.string(r, SPEC.icon)
      const description = d.string(r, SPEC.description)
      const primaryStat = d.string(r, SPEC.primaryStat)
      const specToken = d.string(r, SPEC.token)
      const role = d.fields > ROLE_FLAGS.support
        ? specRole(Object.fromEntries(Object.entries(ROLE_FLAGS).map(([k, c]) => [k, d.uint(r, c) === 1])))
        : undefined
      ordered.push({
        token: d.string(r, SPEC.classToken),
        order: d.uint(r, SPEC.order),
        spec: {
          id: d.uint(r, SPEC.id),
          name,
          ...(specToken && { token: specToken }),
          ...(icon && { icon }),
          ...(primaryStat && primaryStat !== 'None' && { primaryStat }),
          ...(role && { role }),
          ...(description && { description }),
        },
      })
    }
    ordered.sort((a, b) => a.order - b.order || a.spec.id - b.spec.id)
    for (const { token, spec } of ordered) {
      let list = specs.get(token)
      if (!list) specs.set(token, (list = []))
      list.push(spec)
    }
  }
  const uiFile = join(dbcDir, 'client-ui.json')
  const ui = existsSync(uiFile)
    ? (JSON.parse(readFileSync(uiFile, 'utf8')) as { classColors?: Record<string, string>; classIcons?: Record<string, string> })
    : {}
  return { tokens, specs, colors: ui.classColors ?? {}, icons: ui.classIcons ?? {}, ...readRatings(dbcDir), ...readCrit(dbcDir), ...readRegen(dbcDir) }
}

function readRatings(dbcDir: string): Pick<ClassClientInfo, 'ratings'> {
  const ratingsFile = join(dbcDir, 'gtCombatRatings.dbc')
  const scalarFile = join(dbcDir, 'gtOCTClassCombatRatingScalar.dbc')
  if (!existsSync(ratingsFile) || !existsSync(scalarFile)) return {}
  const ratings = DbcFile.read(ratingsFile)
  const scalars = DbcFile.read(scalarFile)
  const scalar = new Map<number, number>()
  for (let r = 0; r < scalars.records; r++) scalar.set(scalars.uint(r, 0), scalars.float(r, 1))
  return {
    ratings: (classId, level) => {
      const lvl = Math.min(Math.max(level, 1), GT_MAX_LEVEL)
      const out: Partial<Record<RatingKind, number>> = {}
      for (const [kind, cr] of Object.entries(COMBAT_RATINGS) as [RatingKind, number][]) {
        const row = cr * GT_MAX_LEVEL + lvl - 1
        if (row >= ratings.records) continue
        const perPercent = ratings.float(row, 0)
        const classScalar = scalar.get((classId - 1) * GT_MAX_RATING + cr + 1) ?? 1
        if (perPercent > 0 && classScalar > 0) out[kind] = Math.round((perPercent / classScalar) * 10000) / 10000
      }
      return out
    },
  }
}

/** gtRegenMPPerSpt: one value per class and level, row (classId - 1) * 100 + level - 1. */
function readRegen(dbcDir: string): Pick<ClassClientInfo, 'regen'> {
  const file = join(dbcDir, 'gtRegenMPPerSpt.dbc')
  if (!existsSync(file)) return {}
  const d = DbcFile.read(file)
  return {
    regen: (classId, level) => {
      const row = (classId - 1) * GT_MAX_LEVEL + Math.min(Math.max(level, 1), GT_MAX_LEVEL) - 1
      if (row >= d.records) return undefined
      const v = d.float(row, 0)
      return v > 0 ? Math.round(v * 1e8) / 1e8 : undefined
    },
  }
}

/**
 * The gtChanceTo*Crit tables: a base chance per class (row classId - 1) and a chance per point of
 * the stat per class and level (row (classId - 1) * 100 + level - 1), both as fractions. CoAC's
 * ClassicPlus formulas replace them only for the original classes (ClassicPlusStats.h), which
 * aren't playable, so the client's values are the server's.
 */
function readCrit(dbcDir: string): Pick<ClassClientInfo, 'crit'> {
  const pair = (kind: 'Melee' | 'Spell') => {
    const ratio = join(dbcDir, `gtChanceTo${kind}Crit.dbc`)
    const base = join(dbcDir, `gtChanceTo${kind}CritBase.dbc`)
    return existsSync(ratio) && existsSync(base) ? { ratio: DbcFile.read(ratio), base: DbcFile.read(base) } : undefined
  }
  const melee = pair('Melee')
  const spell = pair('Spell')
  if (!melee && !spell) return {}
  const curve = (files: { ratio: DbcFile; base: DbcFile } | undefined, classId: number, level: number): CritCurve | undefined => {
    if (!files) return undefined
    const row = (classId - 1) * GT_MAX_LEVEL + Math.min(Math.max(level, 1), GT_MAX_LEVEL) - 1
    if (classId - 1 >= files.base.records || row >= files.ratio.records) return undefined
    // A class without the stat's ratio (a rage class's intellect) still has the base chance.
    const perPoint = Math.max(files.ratio.float(row, 0), 0)
    const base = files.base.float(classId - 1, 0)
    if (!perPoint && !base) return undefined
    const round = (n: number) => Math.round(n * 1e6) / 1e6
    return { base: round(base * 100), perPoint: round(perPoint * 100) }
  }
  return {
    crit: (classId, level) => {
      const m = curve(melee, classId, level)
      const s = curve(spell, classId, level)
      return { ...(m && { melee: m }), ...(s && { spell: s }) }
    },
  }
}
