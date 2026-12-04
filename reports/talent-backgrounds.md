# Talent tree backgrounds

Written by `npm run data:icons` (step 5 of `npm run update`). Nothing in the data names the
trees' backgrounds, so they are found by name: see scripts/icons/treeBackgrounds.ts. When a pick
is wrong, name the right texture in config/talent-backgrounds.json, for example
`{ "spec-5": "Interface\\TalentFrame\\BarbarianTactics" }` (a tiled texture without its
-TopLeft suffix), and run the step again.

91734 textures under Interface searched.

| Tree | Key | Picked | Size | Other candidates |
| --- | --- | --- | --- | --- |
| Barbarian | class-12 | `Interface\TALENTFRAME\Backgrounds\BarbarianTalentBackground1` | 2048×2048 | `Interface\TALENTFRAME\Backgrounds\BarbarianTalentBackground2` (14)<br>`Interface\TALENTFRAME\Thumbnails\BarbarianClassThumbnails` (13) |
| Barbarian: Brutality | spec-2 | none |  |  |
| Barbarian: Headhunting | spec-1 | none |  |  |
| Barbarian: Ancestry | spec-3 | none |  |  |
| Witch Doctor | class-13 | `Interface\TALENTFRAME\Backgrounds\WitchDoctorTalentBackground1` | 2048×2048 | `Interface\TALENTFRAME\Backgrounds\WitchDoctorTalentBackground2` (14)<br>`Interface\TALENTFRAME\Thumbnails\WitchDoctorClassThumbnails` (13) |
| Witch Doctor: Voodoo | spec-5 | none |  | `Interface\icons\5_voodoonobg` (14) |
| Witch Doctor: Brewing | spec-6 | none |  |  |
| Witch Doctor: Shadowhunting | spec-4 | none |  |  |
| Felsworn | class-14 | `Interface\TALENTFRAME\Backgrounds\DemonHunterTalentBackground1` | 2048×2048 | `Interface\TALENTFRAME\Backgrounds\DemonHunterTalentBackground2` (14)<br>`Interface\icons\ability_demonhunter_specdps` (13)<br>`Interface\icons\ability_demonhunter_spectank` (13)<br>`Interface\icons\ability_demonhunter_spectralsight` (13) |
| Felsworn: Slayer | spec-8 | none |  |  |
| Felsworn: Infernal | spec-7 | none |  | `Interface\icons\espectralinfernal` (13) |
| Felsworn: Tyrant | spec-9 | `Interface\TALENTFRAME\WarlockDemonology` | 320×384 | `Interface\AddOns\AwAddons\Textures\CAOverhaul\2\BG\bg-warlock-demonology` (10) |
| Witch Hunter | class-15 | `Interface\TALENTFRAME\Backgrounds\WitchHunterTalentBackground1` | 2048×2048 | `Interface\TALENTFRAME\Backgrounds\WitchHunterTalentBackground2` (14)<br>`Interface\TALENTFRAME\Thumbnails\WitchHunterClassThumbnails` (13) |
| Witch Hunter: Boltslinger | spec-10 | none |  |  |
| Witch Hunter: Houndmaster | spec-11 | none |  |  |
| Witch Hunter: Black Knight | spec-97 | none |  |  |
| Witch Hunter: Inquisition | spec-12 | none |  |  |
| Stormbringer | class-16 | `Interface\TALENTFRAME\Backgrounds\StormbringerTalentBackground1` | 2048×2048 | `Interface\TALENTFRAME\Backgrounds\StormbringerTalentBackground2` (14)<br>`Interface\TALENTFRAME\Thumbnails\StormbringerClassThumbnails` (13) |
| Stormbringer: Lightning | spec-15 | `Interface\LFGFrame\UI-LFG-BACKGROUND-HallsofLightning` | 256×128 | `Interface\icons\5_lightningnobg` (14)<br>`Interface\icons\5_biglightningnobg` (14)<br>`Interface\icons\custom_25_Lightning_nobg` (14)<br>`Interface\icons\custom_26_Big_Lightning_nobg` (14) |
| Stormbringer: Wind | spec-13 | `Interface\LFGFrame\UI-LFG-BACKGROUND-StormwindStockades` | 256×128 | `Interface\icons\spell_monk_windwalker_spec` (13)<br>`Interface\icons\Achievement_bg_dg_master_of_the_deepwind_gorge` (13)<br>`Interface\icons\inv_10_specialreagentfoozles_primalistrune_wind` (13)<br>`Interface\AddOns\AwAddons\Textures\CAOverhaul\2\BG\Frostwind_ConceptPainting_jlo1` (10) |
| Stormbringer: Maelstrom | spec-14 | none |  |  |
| Knight of Xoroth | class-17 | `Interface\TALENTFRAME\Backgrounds\FleshwardenTalentBackground1` | 2048×2048 | `Interface\TALENTFRAME\Backgrounds\FleshwardenTalentBackground2` (14)<br>`Interface\TALENTFRAME\Thumbnails\FleshwardenClassThumbnails` (13) |
| Knight of Xoroth: War | spec-18 | none |  |  |
| Knight of Xoroth: Hellfire | spec-16 | `Interface\LFGFrame\UI-LFG-BACKGROUND-HellfireCitadel` | 256×128 | `Interface\LFGFrame\UI-LFG-BACKGROUND-HellfireCitadelRaid` (11) |
| Knight of Xoroth: Defiance | spec-17 | none |  |  |
| Guardian | class-18 | `Interface\TALENTFRAME\Backgrounds\GuardianTalentBackground1` | 2048×2048 | `Interface\TALENTFRAME\Backgrounds\GuardianTalentBackground2` (14)<br>`Interface\icons\inv12_apextalent_druid_wildguardian` (13)<br>`Interface\TALENTFRAME\Thumbnails\GuardianClassThumbnails` (13) |
| Guardian: Vanguard | spec-21 | `Interface\TALENTFRAME\PALADINPROTECTION` | 320×384 | `Interface\TALENTFRAME\WarriorProtection` (15)<br>`Interface\icons\inv12_apextalent_paladin_gloryofthevanguard` (13)<br>`Interface\AddOns\AwAddons\Textures\CAOverhaul\2\BG\bg-paladin-protection` (10)<br>`Interface\AddOns\AwAddons\Textures\CAOverhaul\2\BG\bg-warrior-protection` (10) |
| Guardian: Inspiration | spec-20 | none |  |  |
| Guardian: Gladiator | spec-19 | none |  |  |
| Templar | class-19 | `Interface\TALENTFRAME\Backgrounds\MonkTalentBackground1` | 2048×2048 | `Interface\TALENTFRAME\Backgrounds\MonkTalentBackground2` (14)<br>`Interface\icons\_MonkSpecialAttack_Taunt` (13)<br>`Interface\icons\spell_monk_brewmaster_spec` (13)<br>`Interface\icons\spell_monk_mistweaver_spec` (13) |
| Templar: Zealot | spec-23 | none |  |  |
| Templar: Oathkeeper | spec-22 | `Interface\TALENTFRAME\PriestDiscipline` | 320×384 | `Interface\AddOns\AwAddons\Textures\CAOverhaul\2\BG\bg-priest-discipline` (10) |
| Templar: Crusader | spec-24 | none |  | `Interface\icons\5_magicrunesnobg` (14)<br>`Interface\icons\custom_magic_runes_nobg` (14) |
| Bloodmage | class-20 | `Interface\TALENTFRAME\Backgrounds\SonOfArugalTalentBackground1` | 2048×2048 | `Interface\TALENTFRAME\Backgrounds\SonOfArugalTalentBackground2` (14)<br>`Interface\TALENTFRAME\Thumbnails\SonOfArugalClassThumbnails` (13) |
| Bloodmage: Sanguine | spec-26 | `Interface\TALENTFRAME\DeathKnightBlood` | 320×384 | `Interface\icons\uico_blood_spell_01_nobg` (14)<br>`Interface\icons\uico_blood_spell_02_nobg` (14)<br>`Interface\icons\uico_blood_spell_03_nobg` (14)<br>`Interface\icons\uico_blood_spell_04_nobg` (14) |
| Bloodmage: Accursed | spec-27 | `Interface\TALENTFRAME\HunterPetFerocity` | 320×384 |  |
| Bloodmage: Fleshweaver | spec-25 | none |  |  |
| Bloodmage: Eternal | spec-99 | none |  | `Interface\icons\inv12_apextalent_demonhunter_eternalhunt` (13) |
| Ranger | class-21 | `Interface\TALENTFRAME\Backgrounds\RangerTalentBackground1` | 2048×2048 | `Interface\TALENTFRAME\Backgrounds\RangerTalentBackground2` (14)<br>`Interface\TALENTFRAME\Thumbnails\RangerClassThumbnails` (13) |
| Ranger: Archery | spec-28 | none |  |  |
| Ranger: Brigand | spec-30 | none |  |  |
| Ranger: Farstrider | spec-29 | `Interface\TALENTFRAME\HunterSurvival` | 320×384 | `Interface\AddOns\AwAddons\Textures\CAOverhaul\2\BG\bg-hunter-survival` (10) |
| Chronomancer | class-22 | `Interface\TALENTFRAME\Backgrounds\ChronomancerTalentBackground1` | 2048×2048 | `Interface\TALENTFRAME\Backgrounds\ChronomancerTalentBackground2` (14)<br>`Interface\TALENTFRAME\Thumbnails\ChronomancerClassThumbnails` (13) |
| Chronomancer: Infinite | spec-32 | none |  |  |
| Chronomancer: Time | spec-31 | `Interface\LFGFrame\UI-LFG-BACKGROUND-CavernsOfTime` | 256×128 | `Interface\icons\5_timechangingnobg` (14)<br>`Interface\icons\custom_40_timechanging_nobg` (14)<br>`Interface\ICONS\Achievement_BG_win_AB_X_times` (13)<br>`Interface\ICONS\Achievement_BG_win_AV_X_times` (13) |
| Chronomancer: Artificer | spec-33 | `Interface\LFGFrame\UI-LFG-BACKGROUND-CavernsOfTime` | 256×128 | `Interface\icons\5_timechangingnobg` (14)<br>`Interface\icons\custom_40_timechanging_nobg` (14)<br>`Interface\ICONS\Achievement_BG_win_AB_X_times` (13)<br>`Interface\ICONS\Achievement_BG_win_AV_X_times` (13) |
| Necromancer | class-23 | `Interface\TALENTFRAME\Backgrounds\NecromancerTalentBackground1` | 2048×2048 | `Interface\TALENTFRAME\Backgrounds\NecromancerTalentBackground2` (14)<br>`Interface\TALENTFRAME\Thumbnails\NecromancerClassThumbnails` (13) |
| Necromancer: Death | spec-34 | `Interface\TALENTFRAME\DeathKnightBlood` | 320×384 | `Interface\TALENTFRAME\DeathKnightFrost` (15)<br>`Interface\TALENTFRAME\DeathKnightUnholy` (15)<br>`Interface\icons\5_deathnobg` (14)<br>`Interface\icons\5_sumdeathnobg` (14) |
| Necromancer: Rime | spec-36 | none |  |  |
| Necromancer: Animation | spec-35 | `Interface\TALENTFRAME\talentsanimations2` | 2048×2048 | `Interface\TALENTFRAME\talentsanimations3` (13)<br>`Interface\TALENTFRAME\talentsanimations4` (13)<br>`Interface\TALENTFRAME\talentsanimationssheen` (13)<br>`Interface\TALENTFRAME\talentsanimationsmaskfull` (13) |
| Pyromancer | class-24 | `Interface\TALENTFRAME\Backgrounds\PyromancerTalentBackground1` | 2048×2048 | `Interface\TALENTFRAME\Backgrounds\PyromancerTalentBackground2` (14)<br>`Interface\TALENTFRAME\Thumbnails\PyromancerClassThumbnails` (13) |
| Pyromancer: Incineration | spec-38 | none |  |  |
| Pyromancer: Flameweaving | spec-37 | `Interface\TALENTFRAME\WarlockDestruction` | 320×384 | `Interface\AddOns\AwAddons\Textures\CAOverhaul\2\BG\bg-warlock-destruction` (10) |
| Pyromancer: Draconic | spec-39 | none |  | `Interface\icons\inv_10_specialization_tailoring2_draconicneedlework_color1` (13)<br>`Interface\icons\inv_10_specialization_tailoring2_draconicneedlework_color2` (13) |
| Cultist | class-25 | `Interface\TALENTFRAME\Backgrounds\CultistTalentBackground1` | 2048×2048 | `Interface\TALENTFRAME\Backgrounds\CultistTalentBackground2` (14)<br>`Interface\TALENTFRAME\Thumbnails\CultistClassThumbnails` (13) |
| Cultist: Godblade | spec-42 | none |  |  |
| Cultist: Corruption | spec-41 | none |  |  |
| Cultist: Dreadnought | spec-96 | none |  | `Interface\icons\inv_12_profession_leatherworking_leatherworking_specializations_bolsteredbulwarks` (13) |
| Cultist: Heretic | spec-40 | none |  |  |
| Starcaller | class-26 | `Interface\TALENTFRAME\Backgrounds\StarcallerTalentBackground1` | 2048×2048 | `Interface\TALENTFRAME\Backgrounds\StarcallerTalentBackground2` (14)<br>`Interface\TALENTFRAME\Thumbnails\StarcallerClassThumbnails` (13) |
| Starcaller: Moon Guard | spec-100 | none |  |  |
| Starcaller: Sentinel | spec-44 | none |  |  |
| Starcaller: Moon Priest | spec-43 | none |  |  |
| Starcaller: Warden | spec-45 | `Interface\TALENTFRAME\Backgrounds\FleshwardenTalentBackground1` | 2048×2048 | `Interface\TALENTFRAME\Backgrounds\FleshwardenTalentBackground2` (14)<br>`Interface\TALENTFRAME\Thumbnails\FleshwardenClassThumbnails` (13) |
| Sun Cleric | class-27 | `Interface\TALENTFRAME\Backgrounds\SunClericTalentBackground1` | 2048×2048 | `Interface\TALENTFRAME\Backgrounds\SunClericTalentBackground2` (14)<br>`Interface\TALENTFRAME\Thumbnails\SunClericClassThumbnails` (13) |
| Sun Cleric: Piety | spec-46 | none |  |  |
| Sun Cleric: Valkyrie | spec-47 | none |  |  |
| Sun Cleric: Blessings | spec-98 | none |  |  |
| Sun Cleric: Seraphim | spec-48 | none |  |  |
| Tinker | class-28 | `Interface\TALENTFRAME\Backgrounds\TinkerTalentBackground1` | 2048×2048 | `Interface\TALENTFRAME\Backgrounds\TinkerTalentBackground2` (14)<br>`Interface\TALENTFRAME\Thumbnails\TinkerClassThumbnails` (13) |
| Tinker: Demolition | spec-49 | none |  |  |
| Tinker: Invention | spec-51 | none |  |  |
| Tinker: Mechanics | spec-50 | none |  |  |
| Venomancer | class-29 | `Interface\TALENTFRAME\Backgrounds\ProphetTalentBackground1` | 2048×2048 | `Interface\TALENTFRAME\Backgrounds\ProphetTalentBackground2` (14)<br>`Interface\TALENTFRAME\Thumbnails\ProphetClassThumbnails` (13) |
| Venomancer: Rot | spec-54 | none |  | `Interface\icons\5_venomnobg` (14)<br>`Interface\icons\custom_venom_nobg` (14)<br>`Interface\icons\custom_22_venom_nobg` (14)<br>`Interface\icons\uico_venom_spell_01_nobg` (14) |
| Venomancer: Stalking | spec-53 | none |  |  |
| Venomancer: Fortitude | spec-52 | none |  |  |
| Venomancer: Vizier | spec-101 | none |  |  |
| Reaper | class-30 | `Interface\TALENTFRAME\Backgrounds\ReaperTalentBackground1` | 2048×2048 | `Interface\TALENTFRAME\Backgrounds\ReaperTalentBackground2` (14)<br>`Interface\TALENTFRAME\Thumbnails\ReaperClassThumbnails` (13) |
| Reaper: Harvest | spec-56 | none |  | `Interface\icons\inv_cape_special_harvester_d_01` (13)<br>`Interface\icons\inv_cape_special_harvester_d_01_red` (13)<br>`Interface\icons\inv_cape_special_harvester_d_01_blue` (13)<br>`Interface\icons\inv_cape_special_harvester_d_01_brown` (13) |
| Reaper: Soul | spec-55 | `Interface\LFGFrame\UI-LFG-BACKGROUND-TheForgeofSouls` | 256×128 | `Interface\icons\5_souldevouringnobg` (14)<br>`Interface\icons\inv_cape_special_soulbinder_d_01` (13) |
| Reaper: Domination | spec-57 | none |  | `Interface\icons\inv_cape_special_domination_c_01` (13)<br>`Interface\icons\inv_cape_special_domination_d_01` (13)<br>`Interface\icons\inv_cape_special_domination_d_02` (13) |
| Primalist | class-31 | none |  |  |
| Primalist: Wildwalker | spec-59 | `Interface\TALENTFRAME\Backgrounds\WildwalkerTalentBackground1` | 2048×2048 | `Interface\TALENTFRAME\Backgrounds\WildwalkerTalentBackground2` (19)<br>`Interface\TALENTFRAME\Thumbnails\WildwalkerClassThumbnails` (18)<br>`Interface\icons\inv_10_specialreagentfoozles_primalistrune_fire` (18)<br>`Interface\icons\inv_10_specialreagentfoozles_primalistrune_wind` (18) |
| Primalist: Mountain King | spec-60 | none |  |  |
| Primalist: Geomancy | spec-95 | none |  |  |
| Primalist: Grovekeeper | spec-58 | none |  | `Interface\icons\5_drainlifenobg` (14)<br>`Interface\icons\custom_drainlife_nobg` (14)<br>`Interface\Icons\Ability_Druid_TreeofLife` (13)<br>`Interface\icons\asc_luckycard_Tree_of_Life` (13) |
| Runemaster | class-32 | `Interface\TALENTFRAME\Backgrounds\SpiritmageTalentBackground1` | 2048×2048 | `Interface\TALENTFRAME\Backgrounds\SpiritmageTalentBackground2` (14)<br>`Interface\TALENTFRAME\Thumbnails\SpiritmageClassThumbnails` (13) |
| Runemaster: Glyphic | spec-62 | `Interface\TALENTFRAME\MageArcane` | 320×384 | `Interface\AddOns\AwAddons\Textures\CAOverhaul\2\BG\bg-mage-arcane` (10) |
| Runemaster: Engravement | spec-61 | none |  |  |
| Runemaster: Riftblade | spec-63 | none |  |  |

## Texture paths in the talent addon

- `Interface\AddOns\AwAddons\Textures\Collections\Shadow`
- `Interface\BUTTONS\UI-Quickslot2`
- `Interface\Buttons\ButtonHilight-Square`
- `Interface\Buttons\CheckButtonHilight`
- `Interface\Buttons\UI-Button-Borders2`
- `Interface\Buttons\UI-Button-Outline`
- `Interface\Buttons\UI-EmptySlot`
- `Interface\Buttons\UI-EmptySlot-White`
- `Interface\Buttons\UI-Quickslot-Depress`
- `Interface\Buttons\UI-ScrollBar-Button-Overlay`
- `Interface\Buttons\UI-ScrollBar-ScrollUpButton-Disabled`
- `Interface\Buttons\UI-ScrollBar-ScrollUpButton-Down`
- `Interface\Buttons\UI-ScrollBar-ScrollUpButton-Highlight`
- `Interface\Buttons\UI-ScrollBar-ScrollUpButton-Up`
- `Interface\Buttons\WHITE8x8`
- `Interface\COMMON\ShadowOverlay-Right`
- `Interface\CharacterAdvancement\caCorner`
- `Interface\Common\Common-Input-Border`
- `Interface\Common\White256x256`
- `Interface\FrameGeneral\UI-Background-Marble`
- `Interface\FrameGeneral\UI-Background-Rock2`
- `Interface\GLUES\CHARACTERCREATE\IconBorderRace_H`
- `Interface\Icons\`
- `Interface\Icons\Ability_DualWieldSpecialization`
- `Interface\Icons\Ability_Hunter_BeastCall`
- `Interface\Icons\Ability_Marksmanship`
- `Interface\Icons\INV_Misc_QuestionMark`
- `Interface\Icons\classicon_`
- `Interface\Icons\classicon_hero`
- `Interface\Icons\inv_custom_Talentessence`
- `Interface\Icons\inv_custom_abilityessence`
- `Interface\Icons\inv_custom_talentessence`
- `Interface\Icons\inv_misc_book_16`
- `Interface\Icons\inv_misc_dmc_destructiondeck`
- `Interface\Icons\inv_misc_spyglass_02`
- `Interface\Icons\misc_rune_pvp_random`
- `Interface\Icons\trade_archaeology_draenei_tome`
- `Interface\ItemSocketingFrame\UI-ItemSockets`
- `Interface\LFGFRAME\UI-LFG-ICON-LOCK`
- `Interface\LFGFrame\UI-LFG-ICONS-ROLEBACKGROUNDS`
- `Interface\Minimap\UI-Minimap-ZoomButton-Highlight`
- `Interface\PaperDollInfoFrame\UI-Character-General-BottomLeft`
- `Interface\PaperDollInfoFrame\UI-Character-General-BottomRight`
- `Interface\PaperDollInfoFrame\UI-Character-General-TopLeft`
- `Interface\PaperDollInfoFrame\UI-Character-General-TopRight`
- `Interface\PaperDollInfoFrame\UI-Character-ScrollBar`
- `Interface\PaperDoll\UI-Backpack-EmptySlot`
- `Interface\Pictures\artifactbook-`
- `Interface\SpellBook\SpellBook-SkillLineTab`
- `Interface\SpellBook\SpellBook-SkillLineTab-Glow`
- `Interface\Spellbook\UI-Spellbook-SpellBackground`
- `Interface\TalentFrame\`
- `Interface\TalentFrame\MageFire-`
- `Interface\TalentFrame\TalentFrame-RankBorder`
- `Interface\TalentFrame\TalentsMaskNodeChoice`
- `Interface\TalentFrame\TalentsMaskNodeChoiceFlyout`
- `Interface\TalentFrame\TalentsMaskNodeChoiceLeft`
- `Interface\TalentFrame\TalentsMaskNodeChoiceRight`
- `Interface\TalentFrame\TalentsMaskNodeCircle`
- `Interface\TalentFrame\UI-TalentArrows`
- `Interface\TalentFrame\UI-TalentBranches`
- `Interface\TalentFrame\UI-TalentFrame-DualTalentSpec`
- `Interface\TalentFrame\UI-TalentFrame-SpecTab`
- `Interface\TalentFrame\talents-arrow-head-gray`
- `Interface\TalentFrame\talents-arrow-head-locked`
- `Interface\TalentFrame\talents-arrow-head-red`
- `Interface\TalentFrame\talents-arrow-head-yellow`
- `Interface\Tooltips\UI-Tooltip-Background`
- `Interface\Tooltips\UI-Tooltip-Border`
- `Interface\callboard\atlas_10`
- `Interface\suggestedTalents\slot_glow`
- `Interface\suggestedTalents\suggestedSlotBG`
- `Interface\suggestedTalents\suggestedSlotGlow`
- `Interface\suggestedTalents\suggestedSlothighlight`
- `Interface\suggestedTalents\talent_glow`
- `interface\icons\classicon_`
