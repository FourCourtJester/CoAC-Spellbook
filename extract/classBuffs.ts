/**
 * Each class's stances and long buffs it casts on itself, as conditionals for the planner: the
 * class spells learned by the level cap, at their rank there, and the abilities its talents teach,
 * that put an aura on the caster for a long while (until cancelled, or ten minutes or more), with
 * the stats it gives, the exclusive groups it's in and the talents that make it stronger.
 */
import type { BuffBoost, ClassBuff, TalentEffect, TalentInfo } from '../schema/schema.ts'
import type { ClassTables, CppRow } from '../schema/spellSchema.ts'
import type { ClientData } from './clientData.ts'
import type { Row } from './dumpArchive.ts'
import { effectToStats } from './talents.ts'

/** The shortest buff counted: shorter ones are cooldowns, not kept up. */
const MIN_DURATION = 10 * 60 * 1000
/** Effects putting an aura on the caster: APPLY_AURA, APPLY_AREA_AURA_PARTY, APPLY_AREA_AURA_RAID. */
const AURA_EFFECTS = new Set([6, 35, 65])
/** Targets the caster is among: the caster, an ally, the party or raid around it. */
const SELF_TARGETS = new Set([1, 20, 21, 30, 31, 56, 57])
/** SPELL_EFFECT_LEARN_SPELL: a talent's rank teaching a spell whose modifiers count too. */
const EFFECT_LEARN_SPELL = 36
/** PERIODIC_TRIGGER_SPELL: casting another spell every so often. */
const AURA_PERIODIC_TRIGGER = 23
/** ADD_FLAT_MODIFIER and ADD_PCT_MODIFIER: a talent changing a family of spells. */
const AURA_FLAT_MODIFIER = 107
const AURA_PCT_MODIFIER = 108
/** The spell modifiers that change an effect's value: all of them, or the first, second or third. */
const MOD_ALL_EFFECTS = 8
const MOD_EFFECT: Record<number, number> = { 3: 0, 12: 1, 23: 2 }
/**
 * Buffs a server script lets one of be up at a time, which no spell group says: casting one
 * removes the others. Each list is a group of its own, numbered below zero by its place here, so
 * new ones go at the end.
 */
export const SCRIPTED_GROUPS: number[][] = [
  // Felsworn pacts (AscensionFelswornAuras.cpp, Pact).
  [800029, 800031, 803343, 804764],
  // Pyromancer skins (AscensionPyromancerAuras.cpp).
  [504707, 504720, 680387, 681314],
  // Guardian formations (AscensionClassMechanics.cpp, GUARDIAN_FORMATIONS).
  [800317, 803417],
  // Cultist Presences of Y'Shaarj, N'Zoth, Yogg-Saron and C'Thun, and the Whispers
  // (AscensionCultistAuras.cpp).
  [803035, 803037, 803082, 803339],
  [561386, 561387, 561389, 561390, 561391, 561392, 572637, 572791, 572819, 572905, 573067],
  // Sun Cleric Vows and Devotions, one of each from a caster on a target (AscensionSunClericAuras.cpp,
  // SunClericVows and SunClericDevotions in AscensionSunClericData.h).
  [803489, 803491, 803719, 807435, 807547, 807749],
  [
    300858, 300859, 300862, 300863, 300864, 300865, 300866, 572384, 572385, 572386, 572387, 572388, 572389, 572390, 572552,
    572553, 575040, 575041, 575042, 575043, 575044, 575045, 681160, 800852,
  ],
  // Chronomancer Aeons of Renewal, Resilience, Protection and Oblivion (AscensionChronomancerTime.cpp).
  [806290, 806291, 806292, 806293],
  // Knight of Xoroth Pestilences (AscensionXoroth.cpp, Pestilence; AscensionXorothAuras.cpp).
  [801053, 801054, 802344, 802345, 804786],
  // What those put on enemies: Conquest, Famine and Apocalypse, one from each Knight.
  [801071, 802347, 804801],
  // Guardian standards, by what each puts on those around it: Rallying, Recovery, Supremacy,
  // Spellwarding, Might and Valiance (AscensionGuardianStandards.cpp, ReplaceStandard).
  [500265, 500266, 500299, 500548, 500602, 800629],
  // Witch Doctor idols (Serene, Dark, Jungle, Swift) and effigies (Graven, Shadow, Cursed), by what
  // each puts on those around it (AscensionWitchDoctorSummons.cpp, Slot).
  [504760, 505195, 505212, 804645],
  [504767, 504909, 506820],
]

/**
 * Spells a server script changes, given as what they really do. Tower Formation's armor is the
 * shield's only (SpellInfoCorrections.cpp makes its aura a dummy, Player::UpdateArmor adds it),
 * and its block chance comes from a helper aura the script casts (AscensionClassMechanics.cpp).
 */
const CORRECTIONS: Record<number, TalentEffect[]> = {
  800317: [
    { target: 'block', value: 10 },
    { target: 'armor', value: 50, percent: true, notCounted: 'unmodelled' },
  ],
}

/** The server's spell groups: each spell's groups whose rule lets one of them be up at a time. */
export function exclusiveGroups(members: Row[] = [], rules: Row[] = []): Map<number, number[]> {
  const exclusive = new Set(rules.filter((r) => Number(r.stack_rule) !== 0).map((r) => Number(r.group_id)))
  // Each group's spells, a negative spell_id naming a group whose spells are in it too.
  const direct = new Map<number, number[]>()
  for (const m of members) {
    const list = direct.get(Number(m.id)) ?? []
    list.push(Number(m.spell_id))
    direct.set(Number(m.id), list)
  }
  const spellsOf = (group: number, seen = new Set<number>()): number[] => {
    if (seen.has(group)) return []
    seen.add(group)
    return (direct.get(group) ?? []).flatMap((s) => (s < 0 ? spellsOf(-s, seen) : [s]))
  }
  const out = new Map<number, number[]>()
  for (const group of [...exclusive].sort((a, b) => a - b)) {
    for (const spell of spellsOf(group)) {
      const list = out.get(spell) ?? []
      if (!list.includes(group)) list.push(group)
      out.set(spell, list)
    }
  }
  return out
}

/** The rank of a class's spell it has at `level`: the progression's highest up to it. */
export function rankAt(progression: CppRow[], classId: number, first: number, level: number): number {
  let best: CppRow | undefined
  for (const r of progression) {
    if (Number(r.classId) !== classId || Number(r.firstSpellId) !== first || Number(r.requiredLevel) > level) continue
    if (!best || Number(r.requiredLevel) > Number(best.requiredLevel)) best = r
  }
  return best ? Number(best.spellId) : first
}

/** Every rank of a class's spell in the progression, past its first. */
function ranksOf(progression: CppRow[], classId: number, first: number): number[] {
  const ranks = new Set<number>()
  for (const r of progression) {
    if (Number(r.classId) === classId && Number(r.firstSpellId) === first) ranks.add(Number(r.spellId))
  }
  ranks.delete(first)
  return [...ranks].sort((a, b) => a - b)
}

/** Where one of a buff's stats comes from: the spell, and which of its effects. */
interface EffectSource {
  spell: number
  index: number
}

/**
 * What a buff gives the caster, and where each came from. A buff that keeps casting another on the
 * caster gives what that one does, when it lasts from one cast to the next (the Guardian's Banner
 * of Conquest, whose crit is a 20 second aura cast every 2). One that stacks up isn't followed: how
 * much it gives depends on the fight.
 */
function buffEffects(client: ClientData, spell: number, level: number, follow = true): { effects: TalentEffect[]; from: EffectSource[] } {
  const req = client.spellRequirements(spell)
  if (!req) return { effects: [], from: [] }
  // On while it's up, in whatever form: read like a passive's.
  const always = { ...req, passive: true, stances: 0 }
  const effects: TalentEffect[] = []
  const from: EffectSource[] = []
  for (const e of client.spellEffects(spell, level)) {
    if (!AURA_EFFECTS.has(e.effect) || !SELF_TARGETS.has(e.target)) continue
    if (follow && e.aura === AURA_PERIODIC_TRIGGER && e.triggerSpell && e.period) {
      const duration = client.spellDuration(e.triggerSpell)
      if (duration === undefined || (duration !== -1 && duration < e.period) || client.spellStacks(e.triggerSpell) > 1) continue
      const kept = buffEffects(client, e.triggerSpell, level, false)
      effects.push(...kept.effects)
      from.push(...kept.from)
      continue
    }
    for (const fx of effectToStats(e.aura, e.misc, e.value, always, e.miscB, spell)) {
      effects.push(fx)
      from.push({ spell, index: e.index })
    }
  }
  return { effects, from }
}

/** Whether a family's spell is one an effect's class mask reaches. */
const inMask = (flags: number[], mask: number[]) => flags.some((f, i) => (f & mask[i]!) >>> 0 !== 0)

/** A talent's modifiers on a buff at one rank: the op, flat or percent, and how much. */
interface Modifier {
  op: number
  percent: boolean
  value: number
}

/**
 * The modifiers a spell (a talent's rank, and what it teaches) always has on a buff: a passive's,
 * not a cooldown's for a while (Primal Convergence).
 */
function modifiersOn(client: ClientData, spell: number, buff: { name: number; flags: number[] }, depth = 0): Modifier[] {
  if (!client.spellRequirements(spell)?.passive) return []
  const family = client.spellFamily(spell)
  return client.spellEffects(spell).flatMap((e): Modifier[] => {
    if (e.effect === EFFECT_LEARN_SPELL && e.triggerSpell && depth < 2) return modifiersOn(client, e.triggerSpell, buff, depth + 1)
    if (e.aura !== AURA_FLAT_MODIFIER && e.aura !== AURA_PCT_MODIFIER) return []
    if (e.misc !== MOD_ALL_EFFECTS && MOD_EFFECT[e.misc] === undefined) return []
    if (!family || family.name !== buff.name || !inMask(buff.flags, client.spellClassMask(spell, e.index))) return []
    return [{ op: e.misc, percent: e.aura === AURA_PCT_MODIFIER, value: e.value }]
  })
}

/** The talents of a class making a buff stronger, each op of each talent a boost. */
function buffBoosts(client: ClientData, buff: number, from: EffectSource[], talents: TalentInfo[]): BuffBoost[] {
  // The spell giving each stat is the one a talent changes: the buff, or what it keeps casting. One
  // giving nothing counted still has its talents (the Starcaller's Aspects).
  const sources = from.length ? [...new Set(from.map((f) => f.spell))] : [buff]
  const out: BuffBoost[] = []
  for (const [spell, t] of sources.flatMap((s) => talents.map((t) => [s, t] as const))) {
    const family = client.spellFamily(spell)
    if (!family || !family.name) continue
    const perRank = t.ranks.map((r) => modifiersOn(client, r.spell, family))
    const kinds = new Map<string, Modifier>()
    for (const mods of perRank) for (const m of mods) kinds.set(`${m.op}:${m.percent}`, m)
    for (const [key, kind] of kinds) {
      const all = kind.op === MOD_ALL_EFFECTS
      const effects =
        all && sources.length === 1
          ? undefined
          : from.flatMap((f, i) => (f.spell === spell && (all || f.index === MOD_EFFECT[kind.op]) ? [i] : []))
      if (effects && !effects.length) continue
      const ranks = perRank.map((mods) => mods.filter((m) => `${m.op}:${m.percent}` === key).reduce((n, m) => n + m.value, 0))
      if (ranks.every((v) => v === 0)) continue
      out.push({ talent: t.id, ranks, ...(kind.percent && { percent: true as const }), ...(effects && { effects }) })
    }
  }
  // One talent changing two of the effects alike (Bloodbound Etchings) is one boost.
  return out.reduce<BuffBoost[]>((list, b) => {
    const same = list.find(
      (o) =>
        o.talent === b.talent &&
        !!o.percent === !!b.percent &&
        o.effects &&
        b.effects &&
        o.ranks.join() === b.ranks.join() &&
        !o.effects.some((i) => b.effects!.includes(i)),
    )
    if (same) same.effects = [...same.effects!, ...b.effects!].sort((x, y) => x - y)
    else list.push(b)
    return list
  }, [])
}

/** The spell a talent's rank gives to cast: the rank itself, or what a passive rank teaches. */
function talentAbility(client: ClientData, rank: number): number | undefined {
  const req = client.spellRequirements(rank)
  if (!req) return undefined
  if (!req.passive) return rank
  const taught = client.spellEffects(rank).find((e) => e.effect === EFFECT_LEARN_SPELL && e.triggerSpell)?.triggerSpell
  return taught && client.spellRequirements(taught)?.passive === false ? taught : undefined
}

/** A buff's name to match it with its Greater copy (Greater Blessing of Might). */
const baseName = (name: string) =>
  name
    .toLowerCase()
    .replace(/[’`]/g, "'")
    .replace(/^greater /, '')
    .trim()

const sameEffects = (a: TalentEffect[], b: TalentEffect[]) => JSON.stringify(a) === JSON.stringify(b)

/**
 * Each class's stances and long self buffs, by class ID: the class spells learned by `level` at
 * their rank there, with what they give, their exclusive groups (the server's spell groups whose
 * rule lets one be up at a time, and those its scripts keep, below zero) and the talents boosting
 * them. The abilities the class's talents teach are read the same way, marked with their talent.
 * One giving nothing the planner counts is left out, unless it shares a group with one that does
 * or with other stances. A Greater copy giving the same as its buff is left out.
 */
export function readClassBuffs(
  client: ClientData,
  tables: ClassTables,
  groups: { members?: Row[]; rules?: Row[] },
  talents: Map<number, TalentInfo[]>,
  level: number,
): Map<number, ClassBuff[]> {
  const exclusive = exclusiveGroups(groups.members, groups.rules)
  SCRIPTED_GROUPS.forEach((spells, i) => {
    for (const spell of spells) exclusive.set(spell, [...(exclusive.get(spell) ?? []), -1 - i])
  })
  const byClass = new Map<number, CppRow[]>()
  for (const r of tables.classSpells ?? []) {
    if (Number(r.requiredLevel) > level) continue
    const list = byClass.get(Number(r.classId)) ?? []
    list.push(r)
    byClass.set(Number(r.classId), list)
  }
  /** A buff from its first rank and its rank at the level, or nothing if it isn't one. */
  const readBuff = (classId: number, id: number, spell: number, ranks: number[], talent?: number): ClassBuff | undefined => {
    const req = client.spellRequirements(spell)
    if (!req || req.passive) return undefined
    const duration = client.spellDuration(spell) ?? client.spellDuration(id)
    if (duration === undefined || (duration !== -1 && duration < MIN_DURATION)) return undefined
    const read = buffEffects(client, spell, level)
    const corrected = CORRECTIONS[spell]
    const effects = corrected ?? read.effects
    const buffGroups = exclusive.get(id) ?? (spell !== id ? exclusive.get(spell) : undefined)
    // One with nothing counted is kept only as a choice among others (below).
    if (!effects.length && !buffGroups) return undefined
    const stance = duration === -1
    const boosts = corrected ? [] : buffBoosts(client, spell, read.from, talents.get(classId) ?? [])
    const name = client.spellName(spell) ?? client.spellName(id) ?? `Spell ${id}`
    const icon = client.spellIcon(spell)
    const text = client.spellText(spell)
    const auras = ranks.filter((r) => r !== spell && r !== id)
    return {
      id,
      spell,
      name,
      ...(icon && { icon }),
      ...(text && { text }),
      ...(stance && { stance: true as const }),
      ...(buffGroups && { groups: buffGroups }),
      effects,
      ...(boosts.length && { boosts }),
      ...(auras.length && { auras }),
      ...(talent !== undefined && { talent }),
    }
  }

  const classIds = new Set([...byClass.keys(), ...talents.keys()])
  const out = new Map<number, ClassBuff[]>()
  for (const classId of classIds) {
    const buffs: ClassBuff[] = []
    const seen = new Set<number>()
    for (const row of byClass.get(classId) ?? []) {
      const id = Number(row.spellId)
      if (seen.has(id)) continue
      seen.add(id)
      const spell = rankAt(tables.progression ?? [], classId, id, level)
      const buff = readBuff(classId, id, spell, ranksOf(tables.progression ?? [], classId, id))
      if (buff) buffs.push(buff)
    }
    // The abilities talents teach (Aspect of the Cosmos, Burning Blade): each rank's spell when it's
    // cast, or the spell a passive rank teaches. Up only while the talent is learned.
    for (const t of talents.get(classId) ?? []) {
      const ranks = t.ranks.map((r) => talentAbility(client, r.spell)).filter((s): s is number => s !== undefined)
      if (!ranks.length || ranks.some((s) => seen.has(s))) continue
      for (const s of ranks) seen.add(s)
      const buff = readBuff(classId, ranks[0]!, ranks[ranks.length - 1]!, ranks, t.id)
      if (buff) buffs.push(buff)
    }
    // A buff giving nothing counted stays when its group has buffs that do, or when it's one of a
    // group of stances: which one is up is a choice the player makes, and talents and sims read it
    // (Runic Tattoos: Air, for Wind Walker; the Cultist's Presences, whose procs Hourglass sims).
    const counted = new Set(buffs.filter((b) => b.effects.length).flatMap((b) => b.groups ?? []))
    const stances = buffs.filter((b) => b.stance).flatMap((b) => b.groups ?? [])
    const choice = (g: number) => counted.has(g) || stances.filter((s) => s === g).length > 1
    const chosen = buffs.filter((b) => b.effects.length || b.groups!.some(choice))
    // A Greater copy giving what its buff gives, or nothing counted, is the same conditional: its
    // auras say it's up.
    const kept = chosen.filter((b) => {
      if (!/^greater /i.test(b.name)) return true
      const base = chosen.find(
        (o) =>
          o !== b &&
          !/^greater /i.test(o.name) &&
          baseName(o.name) === baseName(b.name) &&
          (!b.effects.length || sameEffects(o.effects, b.effects)),
      )
      if (!base) return true
      base.auras = [...new Set([...(base.auras ?? []), b.id, b.spell, ...(b.auras ?? [])])].sort((x, y) => x - y)
      return false
    })
    if (kept.length) out.set(classId, kept.sort((a, b) => Number(!!b.stance) - Number(!!a.stance) || a.name.localeCompare(b.name)))
  }
  return out
}
