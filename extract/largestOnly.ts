/**
 * The aura types the server never adds up: it takes the single largest on the unit
 * (Unit::GetMaxPositiveAuraModifier and GetMaxNegativeAuraModifier, or their ByMiscValue and
 * ByMiscMask forms). Read from the server's code at live-2026-12-19.2; check them again when its
 * Unit.cpp, SpellAuraEffects.cpp or Spell.cpp change. The call sites:
 * - healing taken: Unit::SpellHealingBonusTaken, AuraEffect::HandlePeriodicHealAurasTick.
 * - speed: Unit::UpdateSpeed; AscensionMountSpeed.cpp for mounts.
 * - dispel and mechanic: Unit::MagicSpellHitResult (debuff resistance), Unit::ModSpellDuration.
 * - school: Unit::UpdateResistanceBuffModsMod, Unit::CalcAbsorbResist, Unit::SpellTakenCritChance.
 *
 * Left out: MOD_HEALING_DONE_PERCENT. The caster's ones all multiply into its heals; only the
 * heal target's largest negative one also cuts the heal-over-time ticks it takes (the server's
 * arena and battleground dampening), so a healing-done debuff still stacks with the others.
 */
import type { LargestOnlyAura } from '../../src/data/auraSchema.ts'
import { auraName } from './auraNames.ts'

const SPEED = 'Run speed is the largest of MOD_SPEED_NOT_STACK and MOD_SPEED_ALWAYS (those multiply), raised by the largest MOD_INCREASE_SPEED, then cut by the largest MOD_DECREASE_SPEED.'

const TYPES: [number, LargestOnlyAura['per'], LargestOnlyAura['sign'], string?][] = [
  [118, 'type', 'both', 'Healing taken. Nature\u2019s Call (707807) counts only for heals from others, and a server script may take the place of the largest negative. ASCENSION_MOD_HEALING_RECEIVED_PCT (319) multiplies on top.'],
  [259, 'type', 'both', 'Healing taken from heals over time, on top of MOD_HEALING_PCT.'],
  [31, 'type', 'positive', SPEED],
  [33, 'type', 'negative', SPEED],
  [171, 'type', 'positive', SPEED],
  [32, 'type', 'positive', 'Mounted run speed, as MOD_INCREASE_SPEED is on foot.'],
  [172, 'type', 'positive', 'Mounted run speed, as MOD_SPEED_NOT_STACK is on foot.'],
  [206, 'type', 'positive', 'Flight speed.'],
  [207, 'type', 'positive', 'Mounted flight speed.'],
  [210, 'type', 'positive', 'Flight speed.'],
  [211, 'type', 'positive', 'Mounted flight speed.'],
  [191, 'type', 'positive', 'A cap on speed, not a bonus.'],
  [305, 'type', 'positive', 'A floor on run speed, not a bonus.'],
  [178, 'misc', 'both', 'Chance to resist a debuff, by its dispel type (misc).'],
  [234, 'misc', 'negative', 'Shorter effects of a mechanic (misc). The MECHANIC_DURATION_MOD ones add up instead; the stronger of the two applies.'],
  [246, 'misc', 'negative', 'Shorter auras of a dispel type (misc). The MOD_AURA_DURATION_BY_DISPEL ones add up instead; the stronger of the two applies.'],
  [143, 'school', 'positive', 'Resistance; positive MOD_RESISTANCE adds on top.'],
  [179, 'school', 'both', 'Chance to be critically hit by spells of the school.'],
  [194, 'school', 'positive', 'The attacker ignores this share of the target\u2019s absorbs. The larger of this and MOD_TARGET_ABILITY_ABSORB_SCHOOL applies.'],
  [195, 'type', 'positive', 'As MOD_TARGET_ABSORB_SCHOOL, for the spells it affects and the schools in its misc mask; the larger of the two applies.'],
]

export const LARGEST_ONLY: LargestOnlyAura[] = TYPES.map(([aura, per, sign, note]) => ({
  aura,
  auraName: auraName(aura),
  per,
  sign,
  ...(note && { note }),
}))

const BY_AURA = new Map(LARGEST_ONLY.map((t) => [t.aura, t]))

/** Whether an effect of this aura type and value is on a largest-only side. */
export const isLargestOnly = (aura: number, value: number): boolean => {
  const t = BY_AURA.get(aura)
  if (!t || !value) return false
  return t.sign === 'both' || (t.sign === 'positive') === value > 0
}
