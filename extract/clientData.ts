/**
 * Reads the client DBC files the extractor uses and answers the questions it asks: what a spell's
 * tooltip says, what an enchantment gives, which random suffixes exist, what an item set does,
 * and which spells craft which items.
 *
 * Field positions come from the server's src/server/shared/DataStores/DBCStructure.h.
 */
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { RESISTANCES, STAT_KEYS, type Resistance, type StatKey } from '../schema/schema.ts'
import { SECTION_BREAK, stripSpellTags } from '../schema/gameText.ts'
import type { ExportedSpell, SpellAffect } from '../schema/spellSchema.ts'
import { DbcFile } from './dbc.ts'
import type { Row } from './dumpArchive.ts'
import { float32, readSpellEntry, SPELL_FLOAT_FIELDS } from './spellEntry.ts'

const SPELL = {
  attributes: 4,
  /** AttributesEx2. */
  attributesEx2: 6,
  /** Shapeshift forms the spell needs (0: any). */
  stances: 12,
  equippedItemClass: 68,
  equippedItemSubClassMask: 69,
  /** Inventory types the spell needs, as bits 1 << type (0: any). */
  equippedItemInventoryTypeMask: 70,
  iconId: 133,
  recoveryTime: 29,
  categoryRecoveryTime: 30,
  procFlags: 34,
  procChance: 35,
  procCharges: 36,
  maxLevel: 37,
  baseLevel: 38,
  spellLevel: 39,
  stackAmount: 49,
  pointsPerLevel: [77, 78, 79],
  reagent: [52, 53, 54, 55, 56, 57, 58, 59],
  reagentCount: [60, 61, 62, 63, 64, 65, 66, 67],
  durationIndex: 40,
  rangeIndex: 46,
  radiusIndex: [92, 93, 94],
  effect: [71, 72, 73],
  dieSides: [74, 75, 76],
  basePoints: [80, 81, 82],
  aura: [95, 96, 97],
  implicitTargetA: [86, 87, 88],
  amplitude: [98, 99, 100],
  chainTarget: [104, 105, 106],
  maxTargets: 212,
  /** How much each jump of a chained effect keeps ($f1). */
  chainAmplitude: [216, 217, 218],
  /** EffectPointsPerComboPoint ($b1). */
  pointsPerComboPoint: [119, 120, 121],
  itemType: [107, 108, 109],
  triggerSpell: [116, 117, 118],
  miscValue: [110, 111, 112],
  miscValueB: [113, 114, 115],
  name: 136,
  description: 170,
  /** What the client shows on the spell's buff or debuff. */
  toolTip: 187,
  /** The SpellDescriptionVariables.dbc row naming values its text uses ($<scalingbp>). */
  descriptionVariables: 232,
  /** SpellFamilyName: the class whose spell modifiers can reach the spell. */
  familyName: 208,
  /** SpellFamilyFlags: which of the family's spells it is, to its spell modifiers. */
  familyFlags: [209, 210, 211],
  /** EffectSpellClassMask: the family's spells an effect reaches (effect i's three words). */
  effectClassMask: [
    [122, 123, 124],
    [125, 126, 127],
    [128, 129, 130],
  ],
} as const
/** Spell.dbc's text fields (16 languages and a mask each), and the English ones by spell_dbc's names. */
const SPELL_TEXT_START = 136
const SPELL_TEXT_END = 204
const SPELL_TEXT_COLUMNS: [field: number, name: string][] = [
  [SPELL.name, 'Name_Lang_enUS'],
  [153, 'NameSubtext_Lang_enUS'],
  [SPELL.description, 'Description_Lang_enUS'],
  [SPELL.toolTip, 'AuraDescription_Lang_enUS'],
]
/** A float as the 32 bits a DBC stores it as. */
const floatBits = (v: number) => new Uint32Array(new Float32Array([v]).buffer)[0]!
/** How far from a whole number a level-scaled value can be from float error and still count as it. */
const FLOAT_SLACK = 0.005
/**
 * Auras the server ticks (SpellAuraEffects.cpp, AuraEffect::CalculatePeriodic): periodic damage,
 * heal, health and power regeneration (food, drink), trigger spell, energize, leech, health funnel,
 * mana leech, damage percent, power burn, dummy, trigger spell with value.
 */
const PERIODIC_AURAS = new Set([3, 8, 20, 21, 23, 24, 53, 62, 64, 89, 162, 226, 227])
/**
 * Health and mana regeneration (eating, drinking): an amount every 5 sec, which the server adds as
 * it regenerates (Player::RegenerateHealth), so the client totals them as if they ticked every 5 sec.
 */
const REGEN_AURAS = new Set([84, 85])

/** How often an aura with no period of its own in the data ticks, in milliseconds. */
function defaultPeriod(aura: number): number {
  if (REGEN_AURAS.has(aura)) return 5000
  return PERIODIC_AURAS.has(aura) ? 1000 : 0
}
const SPELL_EFFECT_CREATE_ITEM = 24
const SPELL_EFFECT_LEARN_SPELL = 36
const SPELL_EFFECT_ENCHANT_ITEM = 53

const ENCHANT = {
  type: [2, 3, 4],
  amount: [5, 6, 7],
  arg: [11, 12, 13],
  name: 14,
  requiredSkill: 35,
  requiredSkillRank: 36,
  requiredLevel: 37,
} as const
const ENCHANT_TYPE_EQUIP_SPELL = 3
const ENCHANT_TYPE_RESISTANCE = 4
const ENCHANT_TYPE_STAT = 5

const RANDOM_PROPERTY = { enchantments: [2, 3, 4, 5, 6], name: 7 } as const
const RANDOM_SUFFIX = { name: 1, enchantments: [19, 20, 21, 22, 23], allocation: [24, 25, 26, 27, 28] } as const
/** RandPropPoints.dbc: item level, then five Epic, five Rare and five Uncommon columns. */
const RAND_PROP_POINTS = { epic: 1, rare: 6, uncommon: 11 } as const
const ITEM_SET = { name: 1, items: 18, spells: 35, thresholds: 43 } as const
/** ItemExtendedCost.dbc: honor, arena points, then five required items and their counts. */
const EXTENDED_COST = { honor: 1, arena: 2, items: [4, 5, 6, 7, 8], counts: [9, 10, 11, 12, 13] } as const
/** Faction.dbc: the English name. */
const FACTION_NAME = 23
/** ItemDisplayInfo.dbc: the first inventory icon name. */
const DISPLAY_ICON = 5
/** CreatureFamily.dbc: the family's two skill lines (DBCStructure.h, CreatureFamilyEntry). */
const CREATURE_FAMILY = { skillLines: [5, 6] } as const
const SKILL_LINE_ABILITY = { skillLine: 1, spell: 2, raceMask: 3, classMask: 4, supercededBy: 8, acquireMethod: 9 } as const

/** CoAC stats that items carry as equip spells named like "PvE Power (+38)". */
const SPELL_STATS: { pattern: RegExp; stat: StatKey }[] = [
  { pattern: /^PvE Power \(\+(\d+)\)$/, stat: 'pvePower' },
  { pattern: /^PvP Power \(\+(\d+)\)$/, stat: 'pvpPower' },
]

export interface EnchantmentInfo {
  text: string
  stats: Partial<Record<StatKey, number>>
  resistances: Partial<Record<Resistance, number>>
  /** Equip spells the enchantment applies. */
  spells: number[]
}

export interface SpellProcInfo {
  procFlags: number
  procChance: number
  procCharges: number
  recoveryTime: number
  categoryRecoveryTime: number
}

export interface CraftSpell {
  spell: number
  item: number
  skillLine?: number
  reagents: { id: number; count: number }[]
}

export interface EnchantSpell {
  spell: number
  /** The SpellItemEnchantment it applies. */
  enchantment: number
  itemClass: number
  itemSubClassMask: number
  inventoryTypeMask: number
  skillLine?: number
  reagents: { id: number; count: number }[]
}

export interface ItemSetInfo {
  name: string
  items: number[]
  bonuses: { pieces: number; spell: number }[]
}

export class ClientData {
  /** Spell.dbc, with the server's changes once applyServerSpells has run. */
  private spell: DbcFile
  private spellIndex: Map<number, number>
  private readonly enchant: DbcFile
  private readonly enchantIndex: Map<number, number>
  private readonly randomProperty: DbcFile
  private readonly randomPropertyIndex: Map<number, number>
  private readonly itemSet: DbcFile
  private readonly itemSetIndex: Map<number, number>
  private readonly skillLineAbility: DbcFile
  private readonly textCache = new Map<number, string>()
  /** Optional: SpellDuration.dbc (duration index -> milliseconds) and SpellRadius.dbc (index -> yards). */
  private readonly durations = new Map<number, number>()
  private readonly radii = new Map<number, number>()
  /** Optional: SpellRange.dbc, range index -> the furthest it reaches, at an enemy then at a friend. */
  private readonly ranges = new Map<number, [number, number]>()
  /** The same three files in full, for the spell export; and SpellCastTimes.dbc. */
  private readonly durationInfo = new Map<number, NonNullable<ExportedSpell['duration']>>()
  private readonly rangeInfo = new Map<number, NonNullable<ExportedSpell['range']>>()
  private readonly castTimes = new Map<number, NonNullable<ExportedSpell['castTime']>>()
  /** Optional: SpellDescriptionVariables.dbc, row ID -> its named values ($scalingbp=$m2*0.5). */
  private readonly descriptionVariables = new Map<number, Record<string, string>>()
  /** Optional: vendor prices, faction names and item icons. */
  private readonly extendedCost?: DbcFile
  private readonly extendedCostIndex: Map<number, number> = new Map()
  private readonly factionNames: Map<number, string> = new Map()
  private readonly displayIcons: Map<number, string> = new Map()
  /** Optional: ItemRandomSuffix.dbc and RandPropPoints.dbc, for random suffix rolls. */
  private readonly randomSuffix?: DbcFile
  private readonly randomSuffixIndex: Map<number, number> = new Map()
  private readonly randPropPoints?: DbcFile
  private readonly randPropPointsIndex: Map<number, number> = new Map()
  /** Optional: SpellIcon.dbc, icon ID -> icon name. */
  private readonly spellIcons: Map<number, string> = new Map()
  /** Optional: SpellAffect.dbc's rows, in the file's order; undefined without the file. */
  readonly spellAffects?: SpellAffect[]
  /** Optional: CreatureFamily.dbc's skill lines (two per family, zero dropped); undefined without the file. */
  readonly petFamilySkillLines?: number[]

  /** Level used for level-scaled values in spell text ($PL, $ppl1): the planner's level cap. */
  playerLevel: number

  constructor(dir: string, options: { playerLevel?: number } = {}) {
    this.playerLevel = options.playerLevel ?? 60
    const read = (name: string) => DbcFile.read(join(dir, `${name}.dbc`))
    this.spell = read('Spell')
    this.spellIndex = this.spell.index()
    this.enchant = read('SpellItemEnchantment')
    this.enchantIndex = this.enchant.index()
    this.randomProperty = read('ItemRandomProperties')
    this.randomPropertyIndex = this.randomProperty.index()
    this.itemSet = read('ItemSet')
    this.itemSetIndex = this.itemSet.index()
    this.skillLineAbility = read('SkillLineAbility')
    if (existsSync(join(dir, 'SpellDuration.dbc'))) {
      const d = read('SpellDuration')
      for (let r = 0; r < d.records; r++) {
        this.durations.set(d.uint(r, 0), d.int(r, 1))
        this.durationInfo.set(d.uint(r, 0), { base: d.int(r, 1), perLevel: d.int(r, 2), max: d.int(r, 3) })
      }
    }
    if (existsSync(join(dir, 'SpellCastTimes.dbc'))) {
      const d = read('SpellCastTimes')
      for (let r = 0; r < d.records; r++) this.castTimes.set(d.uint(r, 0), { base: d.int(r, 1), perLevel: d.int(r, 2), min: d.int(r, 3) })
    }
    if (existsSync(join(dir, 'ItemRandomSuffix.dbc')) && existsSync(join(dir, 'RandPropPoints.dbc'))) {
      this.randomSuffix = read('ItemRandomSuffix')
      this.randomSuffixIndex = this.randomSuffix.index()
      this.randPropPoints = read('RandPropPoints')
      this.randPropPointsIndex = this.randPropPoints.index()
    }
    if (existsSync(join(dir, 'ItemExtendedCost.dbc'))) {
      this.extendedCost = read('ItemExtendedCost')
      this.extendedCostIndex = this.extendedCost.index()
    }
    if (existsSync(join(dir, 'Faction.dbc'))) {
      const d = read('Faction')
      for (let r = 0; r < d.records; r++) this.factionNames.set(d.uint(r, 0), d.string(r, FACTION_NAME))
    }
    if (existsSync(join(dir, 'ItemDisplayInfo.dbc'))) {
      const d = read('ItemDisplayInfo')
      for (let r = 0; r < d.records; r++) {
        // A few names carry the file's extension ("inv_bow_1h_sid.blp"): the icon is the name.
        const icon = d.string(r, DISPLAY_ICON).replace(/\.blp$/i, '')
        if (icon) this.displayIcons.set(d.uint(r, 0), icon)
      }
    }
    if (existsSync(join(dir, 'SpellIcon.dbc'))) {
      const d = read('SpellIcon')
      for (let r = 0; r < d.records; r++) {
        const path = d.string(r, 1)
        if (path) this.spellIcons.set(d.uint(r, 0), path.split(/[\\/]/).pop()!.replace(/\.blp$/i, ''))
      }
    }
    if (existsSync(join(dir, 'SpellAffect.dbc'))) {
      const d = read('SpellAffect')
      this.spellAffects = []
      for (let r = 0; r < d.records; r++) this.spellAffects.push({ modifier: d.uint(r, 1), affected: d.int(r, 2) })
    }
    if (existsSync(join(dir, 'CreatureFamily.dbc'))) {
      const d = read('CreatureFamily')
      const lines = new Set<number>()
      for (let r = 0; r < d.records; r++) for (const f of CREATURE_FAMILY.skillLines) if (d.uint(r, f)) lines.add(d.uint(r, f))
      this.petFamilySkillLines = [...lines]
    }
    if (existsSync(join(dir, 'SpellRadius.dbc'))) {
      const d = read('SpellRadius')
      for (let r = 0; r < d.records; r++) this.radii.set(d.uint(r, 0), d.float(r, 1))
    }
    if (existsSync(join(dir, 'SpellRange.dbc'))) {
      const d = read('SpellRange')
      for (let r = 0; r < d.records; r++) {
        this.ranges.set(d.uint(r, 0), [d.float(r, 3), d.float(r, 4)])
        const [minHostile, minFriend, maxHostile, maxFriend] = [1, 2, 3, 4].map((f) => float32(d.float(r, f))) as [number, number, number, number]
        this.rangeInfo.set(d.uint(r, 0), { minHostile, maxHostile, minFriend, maxFriend })
      }
    }
    if (existsSync(join(dir, 'SpellDescriptionVariables.dbc'))) {
      const d = read('SpellDescriptionVariables')
      for (let r = 0; r < d.records; r++) this.descriptionVariables.set(d.uint(r, 0), parseDescriptionVariables(d.string(r, 1)))
    }
  }

  /** Loads client data from `dir`, or returns undefined (with the reason) when it isn't there. */
  static tryLoad(dir: string, options: { playerLevel?: number } = {}): ClientData | string {
    const needed = ['Spell', 'SpellItemEnchantment', 'ItemRandomProperties', 'ItemSet', 'SkillLineAbility']
    const missing = needed.filter((n) => !existsSync(join(dir, `${n}.dbc`)))
    if (missing.length) return `missing ${missing.map((n) => `${n}.dbc`).join(', ')} in ${dir}`
    return new ClientData(dir, options)
  }

  /**
   * Changes the spells to what the server runs and sends to players, as the client's files can be
   * behind: each spell_dbc row replaces the client's (or adds a spell it lacks), keeping the
   * client's name, rank and texts where the row's are empty, then coa_client_spell_description's
   * texts go on top, an empty tooltip changing nothing (AscensionCompat.cpp, BuildSpellPatchRows).
   * Run it before reading any spell. Returns how many spells it replaced, added, and gave a text.
   */
  applyServerSpells(overrides: Row[] = [], descriptions: Row[] = []): { replaced: number; added: number; texts: number } {
    const changes = new Map<number, Map<number, number | string>>()
    const counts = { replaced: 0, added: 0, texts: 0 }
    for (const row of overrides) {
      // The table's columns are Spell.dbc's fields, in order.
      const columns = Object.keys(row)
      if (columns.length !== this.spell.fields || SPELL_TEXT_COLUMNS.some(([field, name]) => columns[field] !== name)) {
        throw new Error("spell_dbc's columns are no longer Spell.dbc's fields in order: see applyServerSpells")
      }
      const id = Number(row.ID)
      const clientRow = this.spellIndex.get(id)
      counts[clientRow === undefined ? 'added' : 'replaced']++
      const fields = new Map<number, number | string>()
      columns.forEach((column, field) => {
        if (field >= SPELL_TEXT_START && field < SPELL_TEXT_END) return
        const value = Number(row[column]) || 0
        // The client's own text stays readable: no spell_dbc row names its description variables.
        if (field === SPELL.descriptionVariables && !value) return
        if (!SPELL_FLOAT_FIELDS.has(field)) fields.set(field, value)
        // No spell has a decimal in the millions: it's a float's bits stored as a number (Bless's
        // 1065350000, for 1), so the client's stays.
        else if (Math.abs(value) < 1e6) fields.set(field, floatBits(value))
      })
      // A new spell's empty texts are set too: there's no client text to keep.
      for (const [field, name] of SPELL_TEXT_COLUMNS) {
        if (row[name] || clientRow === undefined) fields.set(field, String(row[name] ?? ''))
      }
      changes.set(id, fields)
    }
    for (const row of descriptions) {
      const id = Number(row.ID)
      if (!this.spellIndex.has(id) && !changes.has(id)) continue
      let fields = changes.get(id)
      if (!fields) changes.set(id, (fields = new Map()))
      fields.set(SPELL.description, String(row.Description ?? ''))
      if (row.ToolTip) fields.set(SPELL.toolTip, String(row.ToolTip))
      counts.texts++
    }
    if (changes.size) {
      this.spell = this.spell.withRows(changes)
      this.spellIndex = this.spell.index()
      this.textCache.clear()
    }
    return counts
  }

  hasSpell(id: number): boolean {
    return this.spellIndex.has(id)
  }

  spellName(id: number): string | undefined {
    const row = this.spellIndex.get(id)
    return row === undefined ? undefined : this.spell.string(row, SPELL.name)
  }

  /** The spell's icon name (Interface\\Icons\\<name>), when SpellIcon.dbc is there. */
  spellIcon(id: number): string | undefined {
    const row = this.spellIndex.get(id)
    return row === undefined ? undefined : this.spellIcons.get(this.spell.uint(row, SPELL.iconId))
  }

  /**
   * The spell's three effects: effect type, aura type, misc values, and the value it applies. With
   * `level`, values that grow with the caster's level are worked out for it, as the server does
   * (SpellInfo::CalcValue): the level, held between the spell's base and max levels, less its
   * spell level or base level (whichever is higher), times the points per level, truncated, added
   * to the base points.
   *
   * One difference, for now: a product within a hair of a whole number counts as that number. The
   * points per level are 32-bit floats (0.1333 for 2 in 15 levels), so 30 levels of them come to
   * 3.999, which the server truncates to 3 and so gives "+9 Spirit" 8. Enchants show the value
   * their name says until that's checked in game: whether Enchant Bracer - Superior Spirit gives 8
   * or 9 at level 60.
   */
  spellEffects(
    id: number,
    level?: number,
  ): { index: number; effect: number; aura: number; misc: number; miscB: number; value: number; triggerSpell: number; target: number; period: number }[] {
    const row = this.spellIndex.get(id)
    if (row === undefined) return []
    return [0, 1, 2]
      .map((i) => {
        const base = this.spell.int(row, SPELL.basePoints[i]!) + (level === undefined ? 0 : this.levelPoints(row, i, level))
        return {
          /** Which of the spell's three effects it is (0 for the first). */
          index: i,
          effect: this.spell.uint(row, SPELL.effect[i]!),
          aura: this.spell.uint(row, SPELL.aura[i]!),
          misc: this.spell.int(row, SPELL.miscValue[i]!),
          miscB: this.spell.int(row, SPELL.miscValueB[i]!),
          // basePoints + 1, as the client shows it (dice of one side add nothing).
          value: base + Math.max(this.spell.int(row, SPELL.dieSides[i]!), 1),
          triggerSpell: this.spell.uint(row, SPELL.triggerSpell[i]!),
          /** Who the effect lands on (ImplicitTargetA): 6 is the enemy targeted. */
          target: this.spell.uint(row, SPELL.implicitTargetA[i]!),
          /** How often a periodic aura works, in milliseconds: 0 when the row doesn't say. */
          period: this.spell.uint(row, SPELL.amplitude[i]!),
        }
      })
      .filter((e) => e.effect !== 0)
  }

  /**
   * What an effect gains from per-level scaling at a level: the points per level times the levels
   * past the spell's level, or its base level when that's higher (SpellInfo.cpp), with the level
   * held to the spell's range and the product truncated. Incinerator, of spell level 20 and base
   * level 30, is 45 spell penetration at 60.
   */
  private levelPoints(row: number, i: number, level: number): number {
    const perLevel = this.spell.float(row, SPELL.pointsPerLevel[i]!)
    if (perLevel === 0) return 0
    const baseLevel = this.spell.uint(row, SPELL.baseLevel)
    const maxLevel = this.spell.uint(row, SPELL.maxLevel)
    let l = Math.max(level, baseLevel)
    if (maxLevel > 0) l = Math.min(l, maxLevel)
    l -= Math.max(baseLevel, this.spell.uint(row, SPELL.spellLevel))
    const points = l * perLevel
    const whole = Math.round(points)
    return Math.abs(points - whole) < FLOAT_SLACK ? whole : Math.trunc(points)
  }

  /** What the spell needs to work: a shapeshift form, or a kind of equipped item. */
  spellRequirements(
    id: number,
  ):
    | { passive: boolean; stances: number; allowUnshifted: boolean; itemClass: number; itemSubClassMask: number }
    | undefined {
    const row = this.spellIndex.get(id)
    if (row === undefined) return undefined
    return {
      // SPELL_ATTR0_PASSIVE: always on, rather than a buff the player casts.
      passive: (this.spell.uint(row, SPELL.attributes) & 0x40) !== 0,
      stances: this.spell.uint(row, SPELL.stances),
      // SPELL_ATTR2_ALLOW_WHILE_NOT_SHAPESHIFTED: on out of a form too, so the forms only add to where it works.
      allowUnshifted: (this.spell.uint(row, SPELL.attributesEx2) & 0x80000) !== 0,
      itemClass: this.spell.int(row, SPELL.equippedItemClass),
      itemSubClassMask: this.spell.int(row, SPELL.equippedItemSubClassMask),
    }
  }

  /** What Spell.dbc says about the spell as a proc, and its own cooldowns (milliseconds). */
  spellProcInfo(id: number): SpellProcInfo | undefined {
    const row = this.spellIndex.get(id)
    if (row === undefined) return undefined
    return {
      procFlags: this.spell.uint(row, SPELL.procFlags),
      procChance: this.spell.uint(row, SPELL.procChance),
      procCharges: this.spell.uint(row, SPELL.procCharges),
      recoveryTime: this.spell.uint(row, SPELL.recoveryTime),
      categoryRecoveryTime: this.spell.uint(row, SPELL.categoryRecoveryTime),
    }
  }

  /**
   * The spell's whole Spell.dbc row for simulators, under SpellEntry's names, with its cast time,
   * duration, range, radii and icon name looked up (when those files are there) and its rendered
   * tooltip.
   */
  exportSpell(id: number): ExportedSpell | undefined {
    const row = this.spellIndex.get(id)
    if (row === undefined) return undefined
    const spell: ExportedSpell = readSpellEntry(this.spell, row)
    const castTime = this.castTimes.get(spell.castingTimeIndex ?? 0)
    if (castTime) spell.castTime = castTime
    const duration = this.durationInfo.get(spell.durationIndex ?? 0)
    if (duration) spell.duration = duration
    const range = this.rangeInfo.get(spell.rangeIndex ?? 0)
    if (range) spell.range = range
    if (spell.effectRadiusIndex) {
      const radius = spell.effectRadiusIndex.map((i) => float32(this.radii.get(i) ?? 0)) as [number, number, number]
      if (radius.some((r) => r)) spell.radius = radius
    }
    const text = this.spellText(id)
    if (text) spell.text = text
    const icon = this.spellIcon(id)
    if (icon) spell.icon = icon
    return spell
  }

  /** How long the spell's aura lasts, in milliseconds: -1 until cancelled, undefined for none. */
  spellDuration(id: number): number | undefined {
    const row = this.spellIndex.get(id)
    if (row === undefined) return undefined
    return this.durations.get(this.spell.uint(row, SPELL.durationIndex))
  }

  /** The spell's family (the class whose modifiers reach it) and its flags in it. */
  spellFamily(id: number): { name: number; flags: [number, number, number] } | undefined {
    const row = this.spellIndex.get(id)
    if (row === undefined) return undefined
    const [a, b, c] = SPELL.familyFlags.map((col) => this.spell.uint(row, col))
    return { name: this.spell.uint(row, SPELL.familyName), flags: [a!, b!, c!] }
  }

  /** The family's spells the spell's effect (0 for the first) reaches, as family flags. */
  spellClassMask(id: number, index: number): [number, number, number] {
    const row = this.spellIndex.get(id)
    const cols = SPELL.effectClassMask[index]
    if (row === undefined || !cols) return [0, 0, 0]
    const [a, b, c] = cols.map((col) => this.spell.uint(row, col))
    return [a!, b!, c!]
  }

  /** How many times the spell's aura stacks: 1 when it doesn't. */
  spellStacks(id: number): number {
    const row = this.spellIndex.get(id)
    return row === undefined ? 1 : Math.max(this.spell.uint(row, SPELL.stackAmount), 1)
  }

  /** A CoAC stat an equip spell represents ("PvE Power (+38)"), if any. */
  spellStat(id: number): { stat: StatKey; value: number } | undefined {
    const name = this.spellName(id)
    if (!name) return undefined
    for (const { pattern, stat } of SPELL_STATS) {
      const m = pattern.exec(name)
      if (m) return { stat, value: Number(m[1]) }
    }
    return undefined
  }

  /**
   * The spell's tooltip text with its $-variables filled in where the data allows. A spell whose
   * text links others' tooltips (`@s:503719:0@`, which the game draws below its own) gets each of
   * them after it, past a SECTION_BREAK: the linked spell's name on a line of its own, then its text.
   */
  spellText(id: number): string {
    const row = this.spellIndex.get(id)
    if (row === undefined) return ''
    const sections = linkedSpells(this.spell.string(row, SPELL.description))
      .filter((linked) => linked !== id)
      .map((linked) => {
        const text = this.plainSpellText(linked)
        return text ? `${SECTION_BREAK}|cFFFFFFFF${this.spellName(linked)}|r\n${text}` : ''
      })
    return this.plainSpellText(id) + sections.join('')
  }

  /** A spell's own tooltip text, without the tooltips it links. */
  private plainSpellText(id: number, depth = 0): string {
    const cached = this.textCache.get(id)
    if (cached !== undefined) return cached
    const row = this.spellIndex.get(id)
    if (row === undefined) return ''
    const description = this.spell.string(row, SPELL.description)
    const unusable = PLACEHOLDER_TEXT.test(description) || WRONG_DESCRIPTIONS.has(id)
    const raw = (unusable ? this.spell.string(row, SPELL.toolTip) : description) || this.spell.string(row, SPELL.name)
    const variables = this.descriptionVariables.get(this.spell.uint(row, SPELL.descriptionVariables))
    // The values are shown as the server gives them, with their per-level scaling, unless the
    // text adds that itself (${$m1+$ppl1}), as the client's own tooltips leave it out.
    const scaled = !/\$\d*ppl/i.test(raw + Object.values(variables ?? {}).join(' '))
    const text = formatSpellText(
      raw,
      (spellId, token, index, inFormula) => this.spellValue(spellId ?? id, token, index, inFormula, scaled),
      (spellId) => (depth < 3 ? this.plainSpellText(spellId, depth + 1) : ''),
      variables,
    )
    this.textCache.set(id, text)
    return text
  }

  /**
   * A variable's value. Inside a ${} formula the client reads $d as seconds and $t1 as
   * milliseconds (${$d*1000/$t1} is the number of ticks); in text they read "4 sec" and "1".
   * Values keep their sign in a formula (${-$m1} of a -20 is 20) and drop it in text. With `scaled`
   * they include the per-level scaling at the player's level, as the server applies it.
   */
  private spellValue(id: number, token: string, index: number, inFormula = false, scaled = false): number | string | undefined {
    const row = this.spellIndex.get(id)
    if (row === undefined) return undefined
    const i = Math.min(Math.max(index, 1), 3) - 1
    const base = this.spell.int(row, SPELL.basePoints[i]!) + (scaled ? this.levelPoints(row, i, this.playerLevel) : 0)
    const dice = this.spell.int(row, SPELL.dieSides[i]!)
    const sign = (n: number) => (inFormula ? n : Math.abs(n))
    // The client reads most variables in either case ($61731S1 is $61731s1); $M (the top of the
    // range) and $PL are the exceptions.
    const t = token === 'M' || token === 'PL' ? token : token.toLowerCase()
    switch (t) {
      case 's':
      case 'm': {
        const min = sign(base + 1)
        const max = sign(base + dice)
        return t === 's' && dice > 1 && max !== min ? `${min} to ${max}` : min
      }
      case 'w':
        // The aura's value on its target, in a buff's text. A 0 is a placeholder the server fills in.
        return sign(base + 1) || undefined
      case 'M':
        return sign(base + Math.max(dice, 1))
      case 'd': {
        const ms = this.durations.get(this.spell.uint(row, SPELL.durationIndex))
        if (ms === undefined || ms < 0) return undefined
        return inFormula ? ms / 1000 : formatDuration(ms)
      }
      case 'o': {
        // Total of a periodic effect: value per tick times the number of ticks. A periodic aura
        // with no period ticks every second, as the server reads it, and eating or drinking every 5.
        const ms = this.durations.get(this.spell.uint(row, SPELL.durationIndex))
        const aura = this.spell.uint(row, SPELL.aura[i]!)
        const period = this.spell.uint(row, SPELL.amplitude[i]!) || defaultPeriod(aura)
        if (ms === undefined || ms <= 0 || !period) return undefined
        // Regeneration is not counted in whole ticks: 17 every 5 sec
        // for 18 sec is 61 (17 * 18 / 5).
        if (REGEN_AURAS.has(aura) && !this.spell.uint(row, SPELL.amplitude[i]!)) return Math.floor((Math.abs(base + 1) * ms) / period)
        return Math.abs(base + 1) * Math.floor(ms / period)
      }
      case 'a': {
        const yards = this.radii.get(this.spell.uint(row, SPELL.radiusIndex[i]!))
        return yards === undefined ? undefined : Math.round(yards * 10) / 10
      }
      case 'r': {
        // How far the spell reaches, at an enemy (or a friend, for one that only reaches them).
        const range = this.ranges.get(this.spell.uint(row, SPELL.rangeIndex))
        if (!range) return undefined
        return Math.round((range[0] || range[1]) * 10) / 10
      }
      case 'b':
        return round2(this.spell.float(row, SPELL.pointsPerComboPoint[i]!))
      case 'PL':
      case 'pl':
        return this.playerLevel
      case 'ppl': {
        // Per-level scaling alone, as the server applies it (a text that has this doesn't get its
        // values scaled as well). Signed: ${-($m1+$ppl1)} turns a debuff's two negatives around.
        const points = this.levelPoints(row, i, this.playerLevel)
        return inFormula ? points : Math.abs(points)
      }
      case 'u':
        return this.spell.uint(row, SPELL.stackAmount) || 1
      case 'h':
        return this.spell.uint(row, SPELL.procChance)
      case 'n':
        return this.spell.uint(row, SPELL.procCharges)
      case 't': {
        const aura = this.spell.uint(row, SPELL.aura[i]!)
        const ms = this.spell.uint(row, SPELL.amplitude[i]!) || defaultPeriod(aura)
        if (!ms) return undefined
        return inFormula ? ms : ms / 1000
      }
      case 'i':
        return this.spell.uint(row, SPELL.maxTargets) || undefined
      case 'f':
        return round2(this.spell.float(row, SPELL.chainAmplitude[i]!))
      case 'x':
        return this.spell.uint(row, SPELL.chainTarget[i]!)
      case 'q':
        return this.spell.int(row, SPELL.miscValue[i]!)
      default:
        return undefined
    }
  }

  enchantment(id: number): EnchantmentInfo | undefined {
    const row = this.enchantIndex.get(id)
    if (row === undefined) return undefined
    const info: EnchantmentInfo = { text: this.enchant.string(row, ENCHANT.name), stats: {}, resistances: {}, spells: [] }
    for (let i = 0; i < 3; i++) {
      const type = this.enchant.uint(row, ENCHANT.type[i]!)
      const amount = this.enchant.int(row, ENCHANT.amount[i]!)
      const arg = this.enchant.uint(row, ENCHANT.arg[i]!)
      if (type === ENCHANT_TYPE_STAT) {
        const key = STAT_KEYS[arg as keyof typeof STAT_KEYS] as StatKey | undefined
        if (key) info.stats[key] = (info.stats[key] ?? 0) + amount
      } else if (type === ENCHANT_TYPE_RESISTANCE) {
        // Resistance schools: 1 holy ... 6 arcane (0 is armor).
        const school = RESISTANCES[arg - 1]
        if (school) info.resistances[school] = (info.resistances[school] ?? 0) + amount
      } else if (type === ENCHANT_TYPE_EQUIP_SPELL && arg) {
        const stat = this.spellStat(arg)
        if (stat) info.stats[stat.stat] = (info.stats[stat.stat] ?? 0) + stat.value
        else info.spells.push(arg)
      }
    }
    return info
  }

  /**
   * An enchantment's raw effects (type, amount, argument) and what it needs: a profession's skill
   * (ring enchants are for enchanters only) and a character level.
   */
  enchantmentEffects(id: number):
    | {
        name: string
        effects: { type: number; amount: number; arg: number }[]
        requiredSkill: number
        requiredSkillRank: number
        requiredLevel: number
      }
    | undefined {
    const row = this.enchantIndex.get(id)
    if (row === undefined) return undefined
    return {
      name: this.enchant.string(row, ENCHANT.name),
      effects: [0, 1, 2]
        .map((i) => ({
          type: this.enchant.uint(row, ENCHANT.type[i]!),
          amount: this.enchant.int(row, ENCHANT.amount[i]!),
          arg: this.enchant.uint(row, ENCHANT.arg[i]!),
        }))
        .filter((e) => e.type !== 0),
      requiredSkill: this.enchant.uint(row, ENCHANT.requiredSkill),
      requiredSkillRank: this.enchant.uint(row, ENCHANT.requiredSkillRank),
      requiredLevel: this.enchant.uint(row, ENCHANT.requiredLevel),
    }
  }

  /**
   * Every spell that enchants an item permanently: the enchantment it applies, the items it takes
   * (item class, subclass mask and inventory type mask; -1 or 0 for any), its profession (skill
   * line) and the materials one cast uses.
   */
  enchantSpells(): EnchantSpell[] {
    const skillOf = new Map<number, number>()
    for (let r = 0; r < this.skillLineAbility.records; r++) {
      skillOf.set(this.skillLineAbility.uint(r, SKILL_LINE_ABILITY.spell), this.skillLineAbility.uint(r, SKILL_LINE_ABILITY.skillLine))
    }
    const out: EnchantSpell[] = []
    for (let row = 0; row < this.spell.records; row++) {
      for (let i = 0; i < 3; i++) {
        if (this.spell.uint(row, SPELL.effect[i]!) !== SPELL_EFFECT_ENCHANT_ITEM) continue
        const enchantment = this.spell.int(row, SPELL.miscValue[i]!)
        if (enchantment <= 0) continue
        const spell = this.spell.uint(row, 0)
        const reagents = SPELL.reagent
          .map((f, k) => ({ id: this.spell.int(row, f), count: this.spell.uint(row, SPELL.reagentCount[k]!) }))
          .filter((r) => r.id > 0 && r.count > 0)
        out.push({
          spell,
          enchantment,
          itemClass: this.spell.int(row, SPELL.equippedItemClass),
          itemSubClassMask: this.spell.int(row, SPELL.equippedItemSubClassMask),
          inventoryTypeMask: this.spell.int(row, SPELL.equippedItemInventoryTypeMask),
          skillLine: skillOf.get(spell),
          reagents,
        })
        break
      }
    }
    return out
  }

  /** A random property ("of the Bear"): its suffix and the enchantments it applies. */
  randomPropertyInfo(id: number): { suffix: string; enchantments: number[] } | undefined {
    const row = this.randomPropertyIndex.get(id)
    if (row === undefined) return undefined
    return {
      suffix: this.randomProperty.string(row, RANDOM_PROPERTY.name),
      enchantments: RANDOM_PROPERTY.enchantments.map((f) => this.randomProperty.uint(row, f)).filter(Boolean),
    }
  }

  /**
   * The spells a spell teaches: itself, plus whatever its "learn spell" effects teach. Quests reward
   * a craft either directly or through such a teaching spell.
   */
  taughtBy(spellId: number): number[] {
    const row = this.spellIndex.get(spellId)
    if (row === undefined) return []
    const out = [spellId]
    for (let i = 0; i < 3; i++) {
      if (this.spell.uint(row, SPELL.effect[i]!) !== SPELL_EFFECT_LEARN_SPELL) continue
      const taught = this.spell.uint(row, SPELL.triggerSpell[i]!)
      if (taught) out.push(taught)
    }
    return out
  }

  /** True when ItemExtendedCost.dbc is present, so vendor token prices are known. */
  hasExtendedCosts(): boolean {
    return this.extendedCost !== undefined
  }

  /** A vendor price from ItemExtendedCost.dbc: honor, arena points and required items. */
  extendedCostInfo(id: number): { honor?: number; arena?: number; items?: { id: number; count: number }[] } | undefined {
    const dbc = this.extendedCost
    const row = this.extendedCostIndex.get(id)
    if (!dbc || row === undefined) return undefined
    const items = EXTENDED_COST.items
      .map((f, k) => ({ id: dbc.uint(row, f), count: dbc.uint(row, EXTENDED_COST.counts[k]!) }))
      .filter((i) => i.id && i.count)
    const honor = dbc.uint(row, EXTENDED_COST.honor)
    const arena = dbc.uint(row, EXTENDED_COST.arena)
    return { ...(honor && { honor }), ...(arena && { arena }), ...(items.length && { items }) }
  }

  factionName(id: number): string | undefined {
    return this.factionNames.get(id)
  }

  /** The icon file name for an item_template.displayid. */
  itemIcon(displayId: number): string | undefined {
    return this.displayIcons.get(displayId)
  }

  /** True when the files for random suffix rolls are present. */
  hasRandomSuffixes(): boolean {
    return this.randomSuffix !== undefined
  }

  /** A random suffix: its name, enchantments, and each enchantment's allocation (out of 10000). */
  randomSuffixInfo(id: number): { suffix: string; enchantments: number[]; allocation: number[] } | undefined {
    const dbc = this.randomSuffix
    const row = this.randomSuffixIndex.get(id)
    if (!dbc || row === undefined) return undefined
    const enchantments: number[] = []
    const allocation: number[] = []
    RANDOM_SUFFIX.enchantments.forEach((f, k) => {
      const ench = dbc.uint(row, f)
      if (!ench) return
      enchantments.push(ench)
      allocation.push(dbc.uint(row, RANDOM_SUFFIX.allocation[k]!))
    })
    return { suffix: dbc.string(row, RANDOM_SUFFIX.name), enchantments, allocation }
  }

  /**
   * The suffix factor for an item: RandPropPoints[item level], column by quality and slot group.
   * Undefined when the item gets none (see GenerateEnchSuffixFactor in the server).
   */
  suffixFactor(itemLevel: number, quality: number, slotIndex: number | undefined): number | undefined {
    const dbc = this.randPropPoints
    const row = this.randPropPointsIndex.get(itemLevel)
    if (!dbc || row === undefined || slotIndex === undefined) return undefined
    const column = quality === 2 ? RAND_PROP_POINTS.uncommon : quality === 3 ? RAND_PROP_POINTS.rare : quality === 4 ? RAND_PROP_POINTS.epic : undefined
    if (column === undefined) return undefined
    return dbc.uint(row, column + slotIndex) || undefined
  }

  itemSetInfo(id: number): ItemSetInfo | undefined {
    const row = this.itemSetIndex.get(id)
    if (row === undefined) return undefined
    const items: number[] = []
    for (let i = 0; i < 10; i++) {
      const item = this.itemSet.uint(row, ITEM_SET.items + i)
      if (item) items.push(item)
    }
    const bonuses: ItemSetInfo['bonuses'] = []
    for (let i = 0; i < 8; i++) {
      const spell = this.itemSet.uint(row, ITEM_SET.spells + i)
      const pieces = this.itemSet.uint(row, ITEM_SET.thresholds + i)
      if (spell && pieces) bonuses.push({ pieces, spell })
    }
    bonuses.sort((a, b) => a.pieces - b.pieces)
    return { name: this.itemSet.string(row, ITEM_SET.name), items, bonuses }
  }

  /** SkillLineAbility.dbc's rows: which spells each skill line teaches, and to whom. */
  skillLineAbilities(): { skillLine: number; spell: number; raceMask: number; classMask: number; supercededBy: number; acquireMethod: number }[] {
    const f = this.skillLineAbility
    return Array.from({ length: f.records }, (_, r) => ({
      skillLine: f.uint(r, SKILL_LINE_ABILITY.skillLine),
      spell: f.uint(r, SKILL_LINE_ABILITY.spell),
      raceMask: f.uint(r, SKILL_LINE_ABILITY.raceMask),
      classMask: f.uint(r, SKILL_LINE_ABILITY.classMask),
      supercededBy: f.uint(r, SKILL_LINE_ABILITY.supercededBy),
      acquireMethod: f.uint(r, SKILL_LINE_ABILITY.acquireMethod),
    }))
  }

  /**
   * Every spell that creates an item, with the item, the profession (skill line) it belongs to, and
   * the materials one cast uses.
   */
  craftSpells(): CraftSpell[] {
    const skillOf = new Map<number, number>()
    for (let r = 0; r < this.skillLineAbility.records; r++) {
      skillOf.set(this.skillLineAbility.uint(r, SKILL_LINE_ABILITY.spell), this.skillLineAbility.uint(r, SKILL_LINE_ABILITY.skillLine))
    }
    const out: CraftSpell[] = []
    for (let row = 0; row < this.spell.records; row++) {
      for (let i = 0; i < 3; i++) {
        if (this.spell.uint(row, SPELL.effect[i]!) !== SPELL_EFFECT_CREATE_ITEM) continue
        const item = this.spell.uint(row, SPELL.itemType[i]!)
        if (!item) continue
        const spell = this.spell.uint(row, 0)
        const reagents = SPELL.reagent
          .map((f, k) => ({ id: this.spell.int(row, f), count: this.spell.uint(row, SPELL.reagentCount[k]!) }))
          .filter((r) => r.id > 0 && r.count > 0)
        out.push({ spell, item, skillLine: skillOf.get(spell), reagents })
      }
    }
    return out
  }
}

/** "15 sec", "2 min", "1 hour" (the client's tooltip style). */
export function formatDuration(ms: number): string {
  const sec = ms / 1000
  if (sec < 60) return `${Math.round(sec * 10) / 10} sec`
  if (sec < 3600) return `${Math.round((sec / 60) * 10) / 10} min`
  const hours = Math.round((sec / 3600) * 10) / 10
  return `${hours} hour${hours === 1 ? '' : 's'}`
}

type ValueLookup = (
  spellId: number | undefined,
  token: string,
  index: number,
  inFormula: boolean,
) => number | string | undefined

/**
 * Character stats a formula can scale with ($SP, $sps, $RAP, $STA), in either case. Shown as
 * coefficients, since they vary per player.
 */
const STATS: Record<string, string> = {
  sp: 'spell power',
  spa: 'Arcane spell power',
  spfi: 'Fire spell power',
  spfr: 'Frost spell power',
  sph: 'Holy spell power',
  spn: 'Nature spell power',
  sps: 'Shadow spell power',
  bh: 'bonus healing',
  ap: 'attack power',
  rap: 'ranged attack power',
  str: 'Strength',
  agi: 'Agility',
  sta: 'Stamina',
  int: 'Intellect',
  spi: 'Spirit',
  // $POWER1: the most mana the player has.
  power: 'maximum mana',
}
const playerStat = (token: string): string | undefined =>
  token.length > 1 && (token === token.toLowerCase() || token === token.toUpperCase()) ? STATS[token.toLowerCase()] : undefined
const statNames = Object.keys(STATS)
  .flatMap((k) => [k, k.toUpperCase()])
  .sort((a, b) => b.length - a.length)
/**
 * Variable names in spell text, longest first so "$ppl1" isn't read as "$p". A stat's name has to
 * end there, so "$stacks" stays "$s" and the text after it.
 */
const TOKEN = String.raw`((?:${statNames.join('|')})(?![a-zA-Z])|ppl|PPL|PL|pl|[a-zA-Z])`

const round2 = (n: number) => Math.round(n * 100) / 100
/** How the client shows a computed value: whole numbers, with one decimal below 10 ("1.5%"). */
const display = (n: number) => (Math.abs(n) >= 10 ? Math.round(n) : Math.round(n * 10) / 10)

/** The text the client's data has for a spell whose own never got filled in. */
const PLACEHOLDER_TEXT = /^If you are reading this you need to update via the launcher/

/** Spells described by another's text, whose buff text is right: Jungle Idol's nature resistance. */
const WRONG_DESCRIPTIONS = new Set([505212])

/** The spells whose tooltips a description links (`@s:503719:0@`, `@s:804378@`), each once, in order. */
export function linkedSpells(raw: string): number[] {
  return [...new Set([...raw.matchAll(/@s:(\d+)[^@]*@/g)].map((m) => Number(m[1])))]
}

/**
 * Fills in a spell description's variables. Handles $s1 (value), $m1, $M1, $h (proc chance),
 * $n (charges), $t1 (period), $d (duration), $o1 (periodic total), $a1 (radius), $u (stacks),
 * $i (targets), $f1 (chain amplitude), $ppl1 (per-level scaling), $PL (player level), references to
 * other spells ($12345s1), arithmetic with abs/min/max/floor/ceil/round and cond/gt/lt
 * (${$m1/10}, $/10;s1), $l singular:plural;, $g male:female;, and $@spelldesc12345. Inside a
 * formula $d is in seconds and $t1 in milliseconds, as the client reads them. Formulas that scale
 * with a player stat ($SP, $sps, $AP, $RAP, $BH, $STA…) become "150 (+30% of spell power)", and a
 * choice between two stats shows both. Variables it can't resolve become "?", though a formula
 * with one still shows the share a stat adds when that doesn't depend on it. Named values
 * ($<scalingbp>) come from `variables`, the spell's row of SpellDescriptionVariables.dbc.
 */
export function formatSpellText(
  raw: string,
  value: ValueLookup,
  otherSpellText: (spellId: number) => string = () => '',
  variables: Record<string, string> = {},
): string {
  let lastNumber = 2
  const resolve = (spellId: string | undefined, token: string, index: string | undefined, inFormula = false) => {
    const v = value(spellId ? Number(spellId) : undefined, token, index ? Number(index) : 1, inFormula)
    if (typeof v === 'number') lastNumber = v
    return v
  }

  let text = withDescriptionVariables(stripSpellTags(raw), variables)
    // $@spelldesc12345: another spell's description.
    .replace(/\$@spelldesc(\d+)/g, (_, id: string) => otherSpellText(Number(id)))
    // ${expression}: arithmetic over variables.
    .replace(/\$\{([^}]*)\}(\.\d)?/g, (_, expr: string, decimals?: string) => {
      // Player stats become {spell power}; values the data doesn't have, such as the client's
      // description variables ($<scalingbp>), become [1], [2]...
      let unknowns = 0
      const substituted = tidyFormula(expr
        .replace(/\$(abs|min|max|floor|ceil|round|cond|gt|lt)\(/gi, (_m, fn: string) => `${fn.toLowerCase()}(`)
        .replace(/\$<[^>]*>/g, () => `[${++unknowns}]`)
        .replace(new RegExp(String.raw`\$(\d+)?${TOKEN}(\d)?`, 'g'), (_m, id, token: string, idx) => {
          const stat = playerStat(token)
          if (stat) return `{${stat}}`
          const v = resolve(id, token, idx, true)
          return typeof v === 'number' ? `(${v})` : `[${++unknowns}]`
        }))
      // $cond($gt($spfi, $spn), A, B): A when the first stat is the higher, B otherwise.
      const choice = /^\s*cond\(\s*gt\(\s*\{([^}]+)\}\s*,\s*\{([^}]+)\}\s*\)\s*,(.*)\)\s*$/.exec(substituted)
      const branches = choice ? splitArguments(choice[3]!) : undefined
      if (choice && branches?.length === 2) {
        const [a, b] = branches.map((branch) => scaledValue(branch, decimals))
        if (!a || !b) return '?'
        if (b.base !== undefined) lastNumber = b.base
        const scaling = (v: { scaling: string[] }) => v.scaling.join(', ')
        const when = `when ${choice[2]} is higher`
        return a.shown === b.shown && a.scaling.length && b.scaling.length
          ? `${a.shown} (${scaling(a)}, or ${scaling(b)} ${when})`
          : `${a.text}, or ${b.text} ${when}`
      }
      const v = scaledValue(substituted, decimals)
      if (!v) return '?'
      if (v.base !== undefined) lastNumber = v.base
      return v.text
    })
    // $/1000;s1 or $*2;12345s1: divide or multiply a variable.
    .replace(new RegExp(String.raw`\$([/*])(\d+);(\d+)?${TOKEN}(\d)?`, 'g'), (_, op: string, n: string, id, token: string, idx) => {
      // A duration here is in milliseconds: $/1000;d is the duration in seconds.
      const duration = token.toLowerCase() === 'd'
      const v = resolve(id, token, idx, duration)
      if (typeof v !== 'number') return '?'
      const amount = duration ? v * 1000 : v
      const result = op === '/' ? amount / Number(n) : amount * Number(n)
      lastNumber = result
      return duration && op === '/' && n === '1000' ? formatDuration(amount) : String(display(result))
    })

  // A named value the data doesn't define.
  text = text.replace(/\$<[^>]*>/g, '?')

  // $lsingular:plural; and $gmale:female;
  text = text.replace(/\$[lL]([^:;]*):([^;]*);/g, (_, one: string, many: string) => (lastNumber === 1 ? one : many))
  text = text.replace(/\$[gG]([^:;]*):([^;]*);/g, (_, male: string) => male)

  // Plain variables, optionally from another spell: $s1, $12345s1, $h, $d.
  text = text.replace(new RegExp(String.raw`\$(\d+)?${TOKEN}(\d)?`, 'g'), (_, id, token: string, idx) => {
    const stat = playerStat(token)
    if (stat) return stat
    const v = resolve(id, token, idx)
    return v === undefined ? '?' : String(typeof v === 'number' ? display(v) : v)
  })
  return text.replace(/\s+/g, ' ').trim()
}

/**
 * Mends a formula with stats written {spell power}, as the client forgives: a stray ")" opens at the
 * start ("$m1+$AP*0.1)*2" is "($m1+$AP*0.1)*2"), an unclosed "(" closes at the end, a stat right
 * after a value is added to it ("$<base>$spfi*0.12"), and a number may end with a point ("*.4.").
 */
function tidyFormula(formula: string): string {
  let text = formula.replace(/(\d)\.(?!\d)/g, '$1').replace(/([)\]\d])\s*(?=\{)/g, '$1+')
  let depth = 0
  let opens = 0
  for (const c of text) {
    if (c === '(') depth++
    else if (c === ')') {
      if (depth) depth--
      else opens++
    }
  }
  text = '('.repeat(opens) + text + ')'.repeat(depth)
  return text
}

/**
 * SpellDescriptionVariables.dbc's text: one "$name=formula" a line ("$scalingbp=$m2*0.5",
 * "$mult=${$m1/100}"), names in lower case.
 */
export function parseDescriptionVariables(raw: string): Record<string, string> {
  const variables: Record<string, string> = {}
  for (const m of raw.matchAll(/\$(\w+)\s*=\s*([\s\S]*?)\s*(?=\$\w+\s*=|$)/g)) variables[m[1]!.toLowerCase()] = m[2]!
  return variables
}

/**
 * Puts each named value's formula where the text uses it: in a formula as (formula), elsewhere as
 * ${formula}. One that names another is filled in too. Names the data lacks are left for later.
 */
function withDescriptionVariables(text: string, variables: Record<string, string>): string {
  if (!Object.keys(variables).length) return text
  // A formula's inside, and the decimals it shows with ("${$m1/10}.1"); undefined when it names a value the data lacks.
  const formula = (name: string, depth = 0): { inner: string; decimals: string } | undefined => {
    const definition = variables[name.toLowerCase()]
    if (definition === undefined || depth > 5) return undefined
    // "$?s48165[a]?a66109[b][c]": read as not known, as the planner reads the text.
    const plain = stripSpellTags(definition)
    const whole = /^\$\{([^}]*)\}(\.\d)?$/.exec(plain)
    let missing = false
    const inner = (whole ? whole[1]! : plain).replace(/\$\{([^}]*)\}/g, '($1)').replace(/\$<([^>]*)>/g, (_, other: string) => {
      const f = formula(other, depth + 1)
      if (!f) missing = true
      return `(${f?.inner})`
    })
    return missing ? undefined : { inner, decimals: whole?.[2] ?? '' }
  }
  return text
    .replace(/\$\{([^}]*)\}/g, (_whole, expr: string) =>
      `\${${expr.replace(/\$<([^>]*)>/g, (m, name: string) => {
        const f = formula(name)
        return f ? `(${f.inner})` : m
      })}}`,
    )
    .replace(/\$<([^>]*)>/g, (m, name: string) => {
      const f = formula(name)
      return f ? `\${${f.inner}}${f.decimals}` : m
    })
}

/**
 * A formula whose player stats are written {spell power} and unknown values [1]: its value with
 * every stat at zero, and how much of each stat it adds ("+30% of spell power"). With an unknown
 * the value is "?", but a stat's share still shows when the unknown doesn't change it
 * ("? (+15% of ranged attack power)" for $m1*$<scalingbp>+$RAP*0.15).
 */
function scaledValue(formula: string, decimals?: string) {
  const at = (stat: string | undefined, unknown: number) =>
    evaluate(
      formula
        .replace(/\{([^}]+)\}/g, (_m, name: string) => (name === stat ? '1' : '0'))
        .replace(/\[\d+\]/g, String(unknown)),
    )
  const known = !/\[\d+\]/.test(formula)
  // Values keep their sign in a formula and the result shows without it: the devs negate a debuff's
  // value (${-$m1}), and Blizzard's own ${$25070m1+$25070ppl1} of a -2 reads 2%.
  const signed = known ? at(undefined, 0) : undefined
  if (known && signed === undefined) return undefined
  const base = signed === undefined ? undefined : Math.abs(signed)
  const shown = base === undefined ? '?' : decimals ? base.toFixed(Number(decimals.slice(1))) : String(display(base))
  const share = (stat: string, unknown: number) => {
    const [without, withStat] = [at(undefined, unknown), at(stat, unknown)]
    return without === undefined || withStat === undefined ? undefined : withStat - without
  }
  const stats = new Set([...formula.matchAll(/\{([^}]+)\}/g)].map((m) => m[1]!))
  const scaling: string[] = []
  for (const stat of stats) {
    const coefficient = share(stat, 0)
    if (coefficient === undefined || (!known && Math.abs(coefficient - (share(stat, 1) ?? NaN)) > 1e-9)) return undefined
    if (coefficient) scaling.push(`+${round2(coefficient * 100)}% of ${stat}`)
  }
  if (!known && !scaling.length) return undefined
  return { base, shown, scaling, text: scaling.length ? `${shown} (${scaling.join(', ')})` : shown }
}

/** Splits "a, max(b, c)" at its top-level commas. */
function splitArguments(list: string): string[] {
  const parts = ['']
  let depth = 0
  for (const ch of list) {
    if (ch === '(') depth++
    if (ch === ')') depth--
    if (ch === ',' && depth === 0) parts.push('')
    else parts[parts.length - 1] += ch
  }
  return parts
}

/**
 * Evaluates + - * / and parentheses over numbers, with abs, min, max, floor, ceil, round, and
 * cond(test, a, b) with gt and lt for its tests. Returns undefined for anything else.
 */
function evaluate(expr: string): number | undefined {
  if (!/^(?:[\d\s+\-*/().,]|abs|min|max|floor|ceil|round|cond|gt|lt)+$/.test(expr)) return undefined
  const FUNCTIONS: Record<string, (...a: number[]) => number> = {
    abs: Math.abs,
    min: Math.min,
    max: Math.max,
    floor: Math.floor,
    ceil: Math.ceil,
    round: Math.round,
    cond: (test, a, b) => (test ? a! : b!),
    gt: (a, b) => (a! > b! ? 1 : 0),
    lt: (a, b) => (a! < b! ? 1 : 0),
  }
  let pos = 0
  const peek = () => expr[pos]
  const skip = () => {
    while (expr[pos] === ' ') pos++
  }
  const number = (): number => {
    skip()
    const fn = /^[a-z]+/.exec(expr.slice(pos))?.[0]
    if (fn) {
      pos += fn.length
      skip()
      pos++ // '('
      const argsList = [sum()]
      for (skip(); peek() === ','; skip()) {
        pos++
        argsList.push(sum())
      }
      pos++ // ')'
      return FUNCTIONS[fn]!(...argsList)
    }
    if (peek() === '(') {
      pos++
      const v = sum()
      skip()
      pos++ // ')'
      return v
    }
    if (peek() === '-') {
      pos++
      return -number()
    }
    // "$AP*.24": a number can start at its decimal point.
    const m = /^(\d+(\.\d*)?|\.\d+)/.exec(expr.slice(pos))
    if (!m) throw new Error('bad number')
    pos += m[0].length
    return Number(m[0])
  }
  const product = (): number => {
    let v = number()
    for (skip(); peek() === '*' || peek() === '/'; skip()) {
      const op = expr[pos++]
      const rhs = number()
      v = op === '*' ? v * rhs : v / rhs
    }
    return v
  }
  const sum = (): number => {
    let v = product()
    for (skip(); peek() === '+' || peek() === '-'; skip()) {
      const op = expr[pos++]
      const rhs = product()
      v = op === '+' ? v + rhs : v - rhs
    }
    return v
  }
  try {
    const v = sum()
    skip()
    return pos === expr.length && Number.isFinite(v) ? v : undefined
  } catch {
    return undefined
  }
}
