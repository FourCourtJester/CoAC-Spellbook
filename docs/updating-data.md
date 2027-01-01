# Updating the item data

How to refresh Spellbook's data, which Masterwork, Hourglass and Vanguard all read, when the CoAC
server or client changes. There are two inputs:

| Input | Where it comes from | When to refresh |
|---|---|---|
| Server data (items, loot, vendors, quests) | The CoAC server repository, fetched automatically | After a server update (a new `live-*` tag) |
| Client data (spells, enchantments, item sets, crafting) | DBC files you extract from your CoAC client | After a client patch |

Both end up in `data/`: `items.json` (the planner's), `spells.json` (simulators') and `auras.json`
(raid planners'), and, while a coming phase is being previewed, `preview.json`.

## One-time setup

You need these on your computer (on Windows, run everything from WSL):

- **Node.js 22 or newer** and **Git**, installed inside WSL (not just on Windows). Check with
  `which node`: it should print a Linux path such as `/home/you/.nvm/...`, not `/mnt/c/...`.
  If it doesn't, install Node in WSL with nvm (<https://github.com/nvm-sh/nvm>).
- The repository cloned into your WSL home folder (`~`), not onto the Windows drive.
- **Docker Desktop**, with WSL integration turned on (Docker Desktop → Settings → Resources →
  WSL integration). The pipeline runs MySQL in a container, so you don't install MySQL itself.
- Your **CoAC game client**, for extracting its DBC files.

Then, in the repository:

```bash
npm install
```

## Quick update: one command

Once the one-time setup is done, a full refresh is one command (start Docker Desktop first):

```bash
npm run update -- --client "C:\Conquest of Azeroth\ConquestOfAzerothGame"
```

The client path is saved (in `work/local.json`, which is not committed), so after the first run:

```bash
npm run update
```

It runs every step below in order, skipping what isn't needed: it re-extracts the DBC files from
your client, fetches the newest live server data, rebuilds the database **only if the server
changed** since the last build (that saves 10+ minutes), extracts the items, and then extracts the
icons those items use. Then, **only if the item data, icons or the game's tooltip texts changed**, it commits `data/`,
`icons/`, `talent-backgrounds/`, `reports/` and `config/` as "Refresh item data" (with the item count and server
version in the message) and pushes. Nothing else you have in progress is included. Close the game
first, since the DBC and icon steps read its archives. Options:

| Option | Effect |
|---|---|
| `--client "<path>"` | Use (and remember) this client folder. |
| `--no-client` | Skip the DBC and icon steps, keeping the files already in `work/dbc/` and `icons/`. |
| `--rebuild` | Rebuild the database even if the server hasn't changed. |
| `--phase N` | Extract for phase N instead of `currentPhase`. |
| `--local-mysql --defaults-file my.cnf` | Use a local MySQL instead of Docker. |
| `--no-commit` | Leave the regenerated data uncommitted, to look at it first. |
| `--no-push` | Commit, but don't push. |

If the push is rejected because the remote has newer commits, your commit stays safe locally;
run `git pull --no-rebase` and then `git push`.

The sections below explain each step, for when something goes wrong or you want to run one on
its own.

## Part 1: Extract the client DBC files

Do this once, and again whenever the CoAC client is patched. Skip it otherwise: the files stay in
`work/dbc/` between runs.

1. **Close the game and its launcher.** The client locks its archives while it runs.
2. Run the extraction, pointing it at your CoAC client folder (the one that contains `Data`). A
   Windows path is fine; it is converted for WSL:

   ```bash
   npm run data:dbc -- --client "C:\Conquest of Azeroth\ConquestOfAzerothGame"
   ```

   It reads every MPQ archive in the client's own load order (base archives, then locale, then
   Blizzard patches, then custom patches such as CoAC's `patch-Z.MPQ`, then custom patches with longer
   names such as `patch-ZG.MPQ`, which CoAC's client also loads), takes each DBC file from the
   highest-priority archive that has it (the same copy the game uses), and writes them to
   `work/dbc/`. It then prints where each file came from and checks them:

   ```
   Extracted:
     Spell.dbc                            from patch-Z.MPQ
     ItemSet.dbc                          from enUS/locale-enUS.MPQ
     ...
   All required files are present and valid.
   ```

   Every required file should say `ok` at the end. `not found in any archive` for an optional file
   just means that feature stays limited; for a required file, see Troubleshooting.

The files it extracts:

| File | Required | Used for |
|---|---|---|
| `Spell.dbc` | yes | spell text, crafting |
| `SkillLineAbility.dbc` | yes | crafting professions |
| `SpellItemEnchantment.dbc` | yes | socket bonuses, random enchants |
| `ItemRandomProperties.dbc` | yes | random enchant rolls on crafted gear |
| `ItemSet.dbc` | yes | set bonuses (the stats they give come from their spells in `Spell.dbc`) |
| `ItemRandomSuffix.dbc`, `RandPropPoints.dbc` | optional | random suffix rolls and their values |
| `SpellDuration.dbc`, `SpellRadius.dbc`, `SpellRange.dbc` | optional | durations, radii and ranges in spell text (otherwise "?") |
| `SpellDescriptionVariables.dbc` | optional | named values in spell text, such as a talent's damage before scaling (otherwise "?") |
| `ItemExtendedCost.dbc` | optional | vendor prices in tokens, marks, honor (and phase gating of those vendor items) |
| `Faction.dbc` | optional | faction names for required reputation |
| `ItemDisplayInfo.dbc` | optional | item icon names |
| `ChrClasses.dbc`, `ChrRaces.dbc` | optional | class and race pickers |
| `ChrSpecs.dbc` | optional | specs, their icons and their roles (tank, healer, damage or support) |
| `gtCombatRatings.dbc`, `gtOCTClassCombatRatingScalar.dbc` | optional | rating conversions and percentages in the stats |
| `gtChanceToMeleeCrit.dbc`, `gtChanceToMeleeCritBase.dbc`, `gtChanceToSpellCrit.dbc`, `gtChanceToSpellCritBase.dbc` | optional | crit chance from agility and intellect (spell crit in the stats) |
| `CharacterAdvancement.dbc`, `CharacterAdvancementClassTypes.dbc`, `CharacterAdvancementTabTypes.dbc`, `SpellIcon.dbc` | optional | CoAC's talent trees (the planner's Talents view, with their icons) |
| `CreatureFamily.dbc` | optional | the pet families' skill lines: pets' passives and abilities in spells.json |
| `SpellAffect.dbc` | optional | which spells a modifier without a class mask changes (`spellAffects` in spells.json) |
| `CharacterAdvancementEssence.dbc` | optional | the talent points at the level cap (otherwise the planner assumes 26 class and 25 spec points) |
| `ItemStat.dbc` | optional | CoAC's item scaling ladders, for `reports/item-scaling.md` |

To re-check the folder later without extracting again:

```bash
npm run data:check-dbc
```

**Never commit these files.** They are the game client's data; `work/dbc/` is in `.gitignore`.
Only the generated `data/items.json` is committed.

### By hand, if the command can't read your client

With Ladik's MPQ Editor (<http://www.zezula.net/en/mpq/download.html>, Windows, free): open the
client's highest patch archive (for example `Data/patch-Z.MPQ`), extract the files above from
`DBFilesClient\`, take any it doesn't have from the next archive down, and copy them into
`work/dbc/`. Then run `npm run data:check-dbc`.

## Part 2: Rebuild the data

1. Start Docker Desktop.
2. Run the whole pipeline:

   ```bash
   npm run data:docker
   ```

   This takes about 10–15 minutes. It runs three steps, which you can also run one at a time:

   | Step | Command | What it does |
   |---|---|---|
   | Fetch | `npm run data:fetch` | Downloads the newest `live-*` tag of the CoAC server repository into `work/server` (only the parts needed) and verifies the world database package. |
   | Build | `npm run data:build-db:docker` | Starts MySQL in Docker, imports the world package, applies every SQL update and module in the server's own order, and dumps the tables the extractor needs into `work/cache/world`. |
   | Extract | `npm run data:extract` | Reads those tables plus `work/dbc/`, applies `config/content.json`, and writes `data/items.json`. |

   **The first time, and after every server update, run the whole pipeline.** Extract works from
   the database the first two steps build, so on a fresh checkout it has nothing to read yet.
   Once that has run, extract alone takes under a minute, so after changing only
   `config/content.json` or the DBC files you just rerun:

   ```bash
   npm run data:extract
   ```

3. Read the end of the output. The extract step prints lines like:

   ```
   [extract] Crafted items: 1385 from recipes, 459 from trainers
   [extract] Client data: 1143 spell texts, 134 item sets, 82 random enchant groups
   [extract] Wrote 9222 items (5.4 MB), version 3254fa91c56cf438
   ```

   A big unexpected jump in the item count usually means new content or a phasing change worth a
   look. The build step may report a failed update: one upstream migration
   (`rev_1787754600000000000.sql`) fails on a starting-spells table and is harmless. Any new
   failures are listed in `work/cache/world/failed-updates.json`.

4. Spot-check in Masterwork's planner, with its `coac-spellbook` submodule pointed at this checkout:

   ```bash
   npm run dev
   ```

   Open the printed address and look up a few items you know from the game.

5. Commit and push the regenerated data (and any config changes):

   ```bash
   git add data reports config
   ```

   ```bash
   git commit -m "Refresh item data"
   ```

   ```bash
   git push
   ```

### Which server version is used

`config/data-source.json` sets `"ref": "latest-live"`, which picks the newest `live-YYYY-MM-DD` tag
of the server repository: what the live realm runs. To pin a specific version, set `ref` to a tag
or commit, or try one without editing the file:

```bash
npm run data:fetch -- --ref live-2026-11-28
```

### Versions

The data carries three numbers, in `manifest.json` and at the top of `items.json`, `spells.json` and
`auras.json`:

| Field | What it is | Changes when |
| --- | --- | --- |
| `release` | The server's live tag and which of our builds of it this is: `2026-11-28+2` is the second data built from `live-2026-11-28`. The planner's header shows it. | Each new live tag starts at `+1`; the count goes up when the data changes on the same tag (an extraction fix, a new export, a phase opening). Missing when the data wasn't built from a live tag. |
| `schemaVersion` | The shape of the files. | A change that breaks readers. Added fields don't change it. |
| `dataVersion` | A hash of the content: share links carry it, and the planner caches by it. | Any change to the data. |

`source.serverTag` and `source.serverCommit` name the server build exactly. `data:fetch` keeps the
live tag on its checkout, and the extract counts the release from the last committed manifest, so
running it again with nothing new keeps the number.

## Part 3: Changing what's included (phases)

Everything about which content counts as live is in `config/content.json`. **Phases are the
server's release stages** (`Ascension.CallboardCache.ReleaseStage` in CoAC's server settings), each
opening the ones before it:

| Phase | Opens |
|---|---|
| 0 | Normal dungeons, the open world, vanilla crafting |
| 1 | Heroic dungeons, Mark of Triumph vendors |
| 2 | Mythic dungeons, Setis, Azuregos |
| 3 | Zul'Gurub |
| 4 | Molten Core, Lord Kazzak, the Will of Soggoth, Kaldros, Korrim Snowgrave, Atal'zul |
| 5 | Onyxia's Lair |
| 6 | Blackwing Lair |
| 7 | Ruins and Temple of Ahn'Qiraj |
| 8 | Naxxramas |

90 is "coming soon" (content the server doesn't stage yet) and 99 "not available". The planner's
top bar numbers phases as players do (coac-logs): normal and Heroic dungeons are Phase 0 and each
stage after is one less than its server number, so Mythic (stage 2) shows as Phase 1
(Masterwork's `src/data/phase.ts`). The config and data keep the server's numbers. Which stage
opens each raid and world boss map, and Heroic and Mythic difficulty, is **read from the server
source on every update** (`src/server/coa/AscensionRaidReleasePolicy.h`), so those follow CoAC
without editing the config; the extract step says if the config's values differed. The same header
says which loot tables the server only rolls in some stages (`IsLootReferenceReleased`, such as the
Treasures of Azeroth world boss pools), and the extraction leaves out those the current phase
doesn't roll. The ones you
will change:

- **`currentPhase`**: the live stage. When the server moves to the next stage, raise it by one.
- **`phases`**: the list of phases, with `levelCap` (highest required level) where it changes. Gear
  above the cap, and quests whose level is above it, wait for a phase that allows them.
  `itemLevelCap` is the highest item level the server gives out: one number, or caps by quality,
  `{ "default": 65, "epic": 61 }` from phase 0 (dungeon blues reach 65, heroic epics 61; anything
  higher is removed from the server's loot). The caps apply to loot only (drops, vendors, quests,
  Worldforged ranks). **Crafted gear and its upgrade kits aren't capped**, since a Superior Robe of
  the Archmage (epic, item level 68) is live in phase 1, and neither are vendor lists marked
  `"itemLevelCap": false` (see `vendorLists` below), nor sources listed in `uncappedSources`
  (`"quest:8574"`, written like `sourcePhases`): use it when the game hands out gear above the cap
  on purpose, as the Silithus quest Stalwart's Battlegear does (epic bracers, item level 62), nor
  loot on the maps in `uncappedMaps` (Zul'Gurub, 309, since the server doesn't cap a released raid's
  gear, and the world boss encounters, 880 to 890, whose bosses drop their own gear at item level 66
  to 71; their open-world spawns are in `uncappedSources`, with Zul'Gurub's
  rewards given outside the raid). Both carry forward to later phases, so
  **give a phase its own caps when the server opens it**: without that, Mythic epics stay held to 61. A hint for
  the epic cap: the server's own table for its random world loot (`Bloodforged.EpicMaxItemLevelByStage`)
  is 61, 61, 64, 65, then 70 for stages 0 to 4 and up. To keep a single item above a cap, add its ID
  to `includeItems`.
- **`maps`**: the phase of each zone, dungeon and raid. Raids and world boss maps take their stage
  from the server source; set the others here.
- **`difficultyPhases`**: when Heroic (`1`), Mythic (`2`) and Ascended (`3`) drops become available
  (also taken from the server source).
  Heroic and Mythic versions of dungeon items come from the loot tables, and for the newer custom
  dungeons (Vaults of the Inquisition, Road to De Other Side), whose bosses list only the normal
  item, from the server's `coa_dungeon_loot_variant` table: the version drops where the normal item
  does, at its difficulty.
- **`mapDifficultyPhases`**: holds a difficulty back on one map: map ID, then difficulty, to its
  phase (90 for announced but undated). Empty now: Zul'Gurub's four difficulties open together.
- **`factionPhases`**: the phase a reputation can first be earned in, by faction ID, so quests that
  ask for a rank with it wait: Zandalar Tribe (270) for Zul'Gurub, Brood of Nozdormu (910) for
  Ahn'Qiraj. Leave out the reputations that can be earned from the start.
- **`previewPhase`**: a coming phase to show ahead of time; see "Previewing the next phase" below.
- **`sourcePhases`**: pins one source, written `"type:id"`: for example `"vendor:14921": 3`
  (a vendor), `"drop:6109": 3` (a creature's loot), `"quest:8745": 7` (a quest).
- **`creatureMaps`**: where a creature is, for bosses summoned mid-encounter that have no spawn
  (Sneed in the Deadmines, the Avatar of Hakkar in Sunken Temple): creature entry to maps. Without
  it their drops have nowhere to be. The `drop:` lines of `reports/unplaced-sources.json` list
  creatures that may need one.

Drop chances follow the server's loot rolls: a row's own chance, or for a grouped row without one,
an even share of its group. **A drop of 1% or less is left out when the same item drops somewhere
else at more than 1%**: stray loot rows have the Stockades' prisoners "drop" many dungeon bosses'
items at 0.01% to 1%, which would make them read as random drops across a dozen zones. Items that
only ever drop rarely, like world drops, keep every source, and so do quest items: a quest opens with
the earliest place its items come from, however rare.
- **`vendorLists`**: vendor lists that NPCs open through a menu (Mark of Triumph, token exchanges),
  with a name, the NPCs that open them, and a phase. `"itemLevelCap": false` lets a list sell gear
  above the loot cap: the Mark of Triumph Exchange's epics and Terrance Denman's rings (an ordinary
  vendor in Stormwind and Orgrimmar, listed only for this) are item level 64 in phase 1. Without
  `npcs` or `phase`, a vendor keeps its own spawns and phase.
- **`pvpPhase`** and **`pvpStats`** (not set): hold PvP gear back until `pvpPhase`. Gear that needs
  an honor rank is always PvP (CoAC has none). Gear with a stat in `pvpStats` (resilience) only
  counts as PvP from vendors: crafted gear, Worldforged pickups, drops and quest rewards with
  resilience are included. Since 2026-12-11 neither is set, so PvP gear is included like any
  other gear: the PvP vendors' Resilience gear passes the same phase and item level caps.
- **`excludeReferences`**: shared loot tables to ignore (for example 24003, the stock Outland
  greens).
- **`excludeVendorItems`**: items a vendor's list holds that it doesn't sell on the realm, by vendor
  entry. For example Lhara (14846) at the Darkmoon Faire, whose stock AzerothCore fills out with
  Outland and Northrend materials (Knothide Leather, Motes, Fel Lotus), which would make recipes
  like Knothide Armor Kit look available.
- **`extraCrafts`**: crafts learned in ways the server data doesn't record (scripted objects), with
  where they're learned. For example Smelt Dark Iron at the Spectral Chalice in Blackrock Depths.
  Without an entry, a material only that craft makes counts as unobtainable.
- **`includeItems`** and **`excludeItems`**: item IDs to always include or always leave out.

To try a phase without editing the file:

```bash
npm run data:extract -- --phase 2
```

That writes `data/` too, so run plain `npm run data:extract` again before committing.

### Previewing the next phase

With `previewPhase` set above `currentPhase`, the extract also reads the items as they'll be in that
phase and writes what it adds to `data/preview.json` (`PreviewDataFile` in `schema/schema.ts`):

- the new items, enchants and consumables, in the same shapes as `items.json`'s;
- `upgrades` and `sources`: what live items gain (an upgrade into a preview item, a new place to get
  them), kept apart so the live items don't change;
- the spell texts, sets, enchantments and names those need that `items.json` lacks.

`items.json`, `spells.json` and `auras.json` never mention any of it, so a site shows nothing early
unless it reads `preview.json`, which the manifest lists as `files.preview`. The preview counts
towards `dataVersion`, so a change to it gets its own tag. Preview items' spells aren't in
`spells.json`: simulators get those when the phase opens.

**When the phase opens**, raise `currentPhase` to it: the items move into `items.json`, and
`preview.json` goes away (or set `previewPhase` to the one after). `npm run data:extract --
--no-preview` skips it.

### How crafts and vendor items are phased

A crafted item is available once its recipe (or trainer, quest or item that teaches it) **and every
material** is. Materials come from drops, vendors, gathering (skinning, pickpocketing, disenchanting,
mining nodes and herbs), smelting and other crafts. A material with **no source anywhere** makes the
craft unobtainable: that is what keeps CoAC's Sanguine and Bloodforged sets (Essence of Blood, the
"Bloody ... Essence" raid materials) out until they can be made. Items CoAC has marked "Deprecated"
in their names count as unobtainable.

A **recipe** with no source anywhere holds its craft back the same way, unless the craft can also be
learned another way (a trainer, a quest, another recipe). The craft comes back by itself once the
server gives the recipe a source. If players have the recipe in game, add it to `extraSources`, or pin
the craft with `"crafted:RECIPE_ID": 0` in `sourcePhases`.

CoAC files some recipes as plain items instead of recipes (Leyline Research, which teaches Enchant
2H Weapon - Leyline Conduit). An item that needs a profession and teaches a craft counts as a recipe
whatever its class.

A vendor item is available once the tokens or marks it costs are (from `ItemExtendedCost.dbc`). A
token with **no source anywhere** makes the vendor's items unobtainable: that keeps the Naxxramas
tier token exchanges (Desecrated tokens) out. Tokens that come from scripts, such as Mark of Triumph,
have no source in the data either, so their vendors are placed by `vendorLists` instead, which
overrides this. If a vendor you know is live disappears, pin it with `vendorLists` or
`"vendor:ENTRY": 1` in `sourcePhases`. Items made by using another item ("Use: The Eye of
Divinity") likewise need that item to have a source. A quest that asks for an ordinary item (not a
quest item) with no source anywhere can't be completed either: that keeps out the Naxxramas tier 3
exchange quests, which ask for Desecrated tokens nothing drops.

After each extract, `reports/blocked-crafts.json` lists the materials and recipes with no source and how
many crafts each holds back, itself or through what's made from it (Feralhide through Cured Feralhide).
If something there is actually obtainable in game, it's usually learned or gathered in a way the
data doesn't record: add the craft to `extraCrafts` or the material or recipe to `extraSources`, or tell a
developer.

A craft a class trainer teaches with no profession (`ReqSkillLine` 0) is credited to "Class
trainer" when the item it makes is for some classes only (a positive `AllowableClass`): the
Ranger's Weapon Crafts, which their trainer offers through mod-spellbook. The stock classes'
crafts (a Warlock's Firestone) are in the trainer tables too, but make items any class may use, and
CoAC has no Warlocks, so they stay out. The Weapon Crafts need Crude Leather, which a Ranger gets
from skinning a beast with Bushcraft (a script): it's in `extraSources`.

Containers a script hands out go in `extraSources` too, so what's inside gets a source: Greench's
Returned Present, from Winterspring's Winter Veil world boss. `event` there marks a source that's
only up during an in-game event. The items carry it on their source and stay in the data after the
event ends, since players keep them.

### Upgrades (Worldforged ranks and crafted tiers)

Both kinds of upgrade are real items in the database, so they're listed as items with an
**Upgrade** source:

- **Worldforged**: the Guardian of Time trades an item and Runes for its next rank
  (`worldforged_upgrade` in the server data). He stands in Stormwind and Orgrimmar, so a rank is
  listed like a vendor item there (his spawns' maps). Below Zul'Gurub the top rank is an item
  level 60 blue, always open; each epic rank opens after a raid's last boss (Hakkar for the item
  level 64 ranks, then Ragnaros, Onyxia, Nefarian, C'Thun), so it waits for that raid's stage
  without being listed as found in the raid. A rank whose base can't be placed (a Worldforged
  pickup in a zone the data doesn't place, such as Sunstrider Isle) is in
  `reports/unplaced-sources.json` under the Guardian's name, with every rank above it. When a
  pickup's loot has both a rank and the next one, the pickup counts only for the lower rank.
- **Crafted**: a profession upgrade kit raises a crafted item to its Refined, Superior and
  Masterwork copies (same name and look, tagged with the tier). `crafting.maxUpgradeSteps` is how
  far kits go, as `CoA.Crafting.MaxUpgradeSteps` on the server: 2 (Superior) by default.
  Masterwork kits need Molten Core and Blackwing Lair materials, so none exist before those stages.
  Each rank costs the base's recipe plus one kit per tier (2 kits for Superior). The kit is the one
  of the same profession named after one of the recipe's materials ("Thorium Bar Upgrade Kit" for
  Lionheart Helm); failing that, the kit whose own recipe shares the most materials. A rank is only
  available when its kit is: the Elementium kits (for Arcanite and Mooncloth recipes) need
  Elementium Shard, which nothing drops yet, so those ranks wait. Recipes with no matching kit at
  all (mostly Engineering goggles and Dark Iron gear) list their ranks without a kit cost.

The planner's slot picker lists only the top rank available in the phase; the item browser lists
every rank.

### Finding things that are missing

After each extract, `reports/unplaced-sources.json` lists sources the data can't place, with the
items that are missing because of them, biggest first. Typical entries:

- A vendor list with no name (`"source": "vendor:9480531"`): a menu-driven vendor. Add it to
  `vendorLists` with its phase.
- A creature the data can't place: add `"drop:ENTRY": PHASE` to `sourcePhases`.

These are missing on purpose (as noted in Masterwork before the extraction moved here):

- **Winter Veil vendors** (13420, 13429, 13433, 13435): Musket of the Gate Warden (item level 68)
  and Crystalized Water Spike (72) are above the item level cap and weren't found in game on
  2026-12-11. If they turn out to be sold, add a `vendorLists` entry with `itemLevelCap: false`.
- **Alterac Valley's bosses**: disabled on the server.
- **Heroic Gahz'rilla Fang and Scale Armor**: Gahz'rilla has no Heroic copy, and their only source
  was a roll on the random dungeon pool.
- **The Held In Off-hand enchants and Enchant Bracer - Minor Health**: no source on the server as of
  2026-12-04.
- **25 enchants and two consumables whose recipes have no source** on the server as of
  live-2026-12-25. Among them: Enchant Cloak - Dragon Fire, Draconic Might and Blazing, the Expertise
  enchants, Enchant Bracer - Superior Agility, the six Cloak Linings (the High-Risk black market
  recipe drops skip exactly those), Radley's Scope, Mossflayer Armor Patch, Dirge's Nevermelt Ice
  Cream and Brilliant Alchemist Oil. They return by themselves if the server adds a source.

## Icons

The last step of `npm run update` reads `Interface\Icons\<name>.blp` from the client's archives for
every icon the item data uses (items, materials, tokens, set pieces) and every spell's icon in
`spells.json` (for simulators; the planner doesn't show them), decodes it and writes
`icons/<name>.png`. Like the DBC files, each icon comes from the highest-priority archive, so
CoAC's own icons are the ones the game shows. Only icons whose image changed are rewritten, so a
refresh only commits real changes. Icons the data no longer uses are kept: Pages serves the latest
`main`, and a site on an older data version still links to them. To run the step on its own,
after `npm run data:extract`:

```bash
npm run data:icons -- --client "C:\Conquest of Azeroth\ConquestOfAzerothGame"
```

Icons it can't find are listed at the end; the site shows the game's question mark for them.

### Role icons

Each spec's `role` in `items.json` comes from ChrSpecs.dbc's flags: support if the spec is flagged
for support (the six specs with a support track), else tank or healer if flagged, else damage. The
icon step writes one icon per role, `icons/role_tank.png`, `role_healer.png`,
`role_damage.png` and `role_support.png`, cut from the group finder's
`Interface\LFGFrame\UI-LFG-ICON-ROLES`. CoAC's version is 256×256 with four 66px badges in a 2×2
grid: the green flag (support, the group finder's fourth role), healer, tank and damage. The
client's `GetTexCoordsForRole` would override those cells if its Lua defined it (it doesn't today).
`reports/role-icons.md` lists each pick, the cells the client defines and the textures named for a
role; `--dump-role-textures` saves those textures as PNGs in `reports/role-textures/` to look at. To use another texture for a role, name it in `config/role-icons.json`:

```json
{ "support": "Interface\\Icons\\Spell_Holy_PowerInfusion" }
```

### Talent tree backgrounds

The same step writes each talent tree's background to `talent-backgrounds/<key>.jpg`
(`class-<id>` for a class tree, `spec-<id>` for a spec's) with an `index.json` the planner reads.
Nothing in the data names these textures, so the step guesses for each class: it looks through the
client's `Interface\` textures for one whose path sounds like a talent screen and whose file name
holds the class's name or token (the game's is `<Class>TalentBackground1`). Textures the talent
UI's own `.lua` and `.xml` files name are preferred; textures split into four tiles (`-TopLeft`,
`-TopRight`, ...) are stitched back together.

The game's texture is an atlas: one wide scene drawn twice, a bright copy over a dim one, in the
top left of a black square. The step keeps the bright copy and leaves out the black, shrinks it to
at most 1,024 pixels wide and saves it as a JPEG. The planner shows the scene across both trees,
as the game does: the class tree its left side, the spec tree its right. A spec tree gets its own
background only when config names one (below). Trees with no match have a plain background.

`reports/talent-backgrounds.md` lists each tree's pick, the other candidates and the texture paths
the talent UI names. If a pick is wrong, name the right texture (its path without the extension)
in `config/talent-backgrounds.json`:

```json
{ "spec-12": "Interface\\TalentFrame\\BarbarianTactics" }
```

The file names one now: the Primalist's scene is `WildwalkerTalentBackground1`, after its first
spec, so the class name doesn't find it.

## Base stats

A class's base health, mana and primary stats come from `player_class_stats` at the level cap,
plus the race's `player_race_stats`. CoAC's own level-60 values replace them where the server has
them: a class's row in `ascension_class_stats` stands in for its `player_class_stats` row, and
`ascension_race_class_stats` adds a per race and class adjustment, carried in the data as the
class's `raceStats` (a stat stops at zero, as on the server). The server reads those tables only
with `CoA.ClassLevelSixtyStats.Enable = 1` in coa.conf; its default is 0, but the live realm has it
on (a Human Primalist's sheet matched them in December 2026), so the extraction always uses them
when the database has them.

## Item scaling

CoAC scales loot and quest rewards per copy: the item keeps its ID, but each copy is stored with a
level and takes that level's row of the item's ladder in the client's `ItemStat.dbc` (item level,
stats, required level, sell price). A copy looted at level 60 gets the ladder's row for 65, or its
top row when lower, so some gear shows a higher item level in game than in the item data (Ring of
Embered Thought: 60 stored, 62 in game). Worldforged-tagged items are not scaled. After each
extract with `ItemStat.dbc` in the folder, `reports/item-scaling.md` lists the gear in the data that
a level 60 looter gets above its stored item level, with the stats it gets. The planner still shows
the stored item.

## Conditional talents

After each extract, `reports/talent-conditionals.md` lists, by class and tree, the talents that
count only while switched on under Conditionals (a buff cast, a proc's buff at its most stacks, a
bonus in a form) or while their debuff is kept up, with their top rank's effects. Under "Worth a
look" are talents whose text reads like a temporary effect ("for 10 sec", "stacking 5 times", "a
25% chance to", "while in Beetle Form") but which the extraction found nothing conditional in:
procs a server script casts, forms named only in the text, effects the planner doesn't model. To
rebuild the report from `data/items.json` without a full update, run
`npm run data:talent-report`.

## Class stances and buffs

Each class's `buffs` (in `items.json`, under the class) are the stances and long buffs it casts
on itself, shown first under Conditionals. They're read from the client's spell tables in
`work/dbc/` (effects, durations, families), which `--no-client` reuses; without them a class has
no `buffs`. `extract/classBuffs.ts` takes the class
spells learned by level 60 at their rank there, and the abilities talents teach (marked with their
`talent`), keeps those lasting until cancelled or ten minutes or more that put an aura on the
caster (or its party or raid), and reads what each aura gives as a talent's would. A buff that keeps
casting another on the caster gives what that one does (the Guardian's Banners). One-at-a-time groups come from the server's `spell_group` and
`spell_group_stack_rules`, plus the lists in `SCRIPTED_GROUPS` for buffs a script swaps (a new
one goes at the end, since the place in the list is the group's number, with its script named beside
it). A buff giving nothing the planner counts is left
out, unless it's one at a time with buffs that do: then it's kept as a choice with no effects, for
talents and simulators that ask which is up (Runic Tattoos: Air, for Wind Walker). A Greater copy
giving nothing counted goes with its buff. A buff a script changes is given by hand in
`CORRECTIONS`. Talents boosting a buff are found from their passive spell modifiers on the
buff's family; a talent whose modifier comes from a cooldown is left out.

## Proc rates (for simulators)

The planner doesn't use proc rates, but `items.json` carries them for simulators that read the same
data (Hourglass). They follow the server's code, not the tooltips. Talents and other modifiers that
change a proc chance aren't applied.

A rate (`ProcRate` in `schema/schema.ts`) has one of three forms:

- `ppm`: procs per minute. The chance per hit is weapon speed in seconds × PPM / 60.
- `chance`: a flat percentage.
- `weapon: true`: the server's weapon chance, which CoAC uses for an item chance of 100 or more and
  for an enchantment with no chance of its own. It is weapon speed in seconds × 1.8% in the main
  hand and × 1.6% in the off hand.

A rate may also have a `cooldown` in milliseconds.

The rates are kept in three places:

| Where | What | From |
|---|---|---|
| `items[].spells[].proc` | An item's chance-on-hit spell (trigger 2). | The item's `spellppmRate`, `spellcooldown` and `spellcategorycooldown`, then Spell.dbc's chance and cooldowns. |
| `enchants[].procs` | An enchantment's chance-on-hit spells, by spell ID. | `spell_enchant_proc_data` (by enchantment), then the enchantment's own amount. |
| `consumables[].procs` | A weapon coating's chance-on-hit spells, by spell ID, as for an enchant. A coating with a chance on hit and no stats is kept only when one class makes it for itself (an item with a positive `AllowableClass`, such as the Ranger's Burning Toxin); a Rogue's poisons aren't. | As `enchants[].procs`. |
| `procs` | Every proc aura in `spells` (equip spells such as Hand of Justice, set bonuses, enchantment spells), by spell ID. It adds `procFlags` (what can trigger it) and `charges`. | `spell_proc`, then Spell.dbc where the row leaves a value at 0. |

`spell_proc` and `spell_enchant_proc_data` arrive with the world database. Your first update after
they were added rebuilds it on its own ("the extractor now needs more tables"). Without them, the
extract says so and takes the rates from Spell.dbc alone. Crusader then reads as the weapon chance
instead of its 1 PPM.

## Item cooldowns and charges (for simulators)

Each `items[].spells[]` entry also carries its slot's `item_template` cooldown fields, left out at
their defaults: `cooldown` (`spellcooldown_N`, default -1), `category` (`spellcategory_N`, 0),
`categoryCooldown` (`spellcategorycooldown_N`, -1) and `charges` (`spellcharges_N`, 0). The
server (`Player::AddSpellAndCategoryCooldowns`) uses the item's cooldown, category and category
cooldown when either cooldown is 0 or more, and the spell's own (`recoveryTime`, `category`,
`categoryRecoveryTime` in spells.json) when both are -1. Items sharing a category share its
cooldown. `charges` above 0 are uses before the item is spent but kept; below 0 the item is used
up with the last.

## Spell export (for simulators)

Next to `items.json`, the extract writes `data/spells.json` for simulators (Hourglass). The
planner doesn't read it. Its shape is `SpellDataFile` in `schema/spellSchema.ts`, and its
`dataVersion` is the same as `items.json`'s. It is written only with the client's DBC files.

**Which spells.** It starts from every rank of every talent, every racial passive and ability,
the spells of the items in `items.json`, every spell an item, enchantment or set bonus names, the
enchants that can be had (the enchanting spell and the enchantment's proc, equip and use spells,
types 1, 3 and 7), the consumables' spells, and every spell the server's class tables name (below):
class spells and trainer offers up to the level cap, every rank in the progression (above the cap too, since a
simulator picks the rank by level), and the resource tables' spells, each ID of a
`firstSpellId`–`lastSpellId` span included, the spells the server's scripts cast (below), and
the spells pets get from their family (`extract/petSpells.ts`): for each skill line of
CreatureFamily.dbc, its SkillLineAbility rows learned with the skill (AcquireMethod 2) whose spell
is passive at spell level 0 (`Pet::LearnPetPassives`) or has a spell level up to the level cap
(`Pet::learnLevelupSpells`), only the highest rank of each, such as Claw, Bite and Smack at level 56
and the Hunter Pet Scaling and Tamed Pet Passive spells. Without CreatureFamily.dbc these are left
out. It then adds every spell those lead to:

- each effect's `effectTriggerSpell` (trigger spell effects and auras, and learn spell, which names
  its spell there rather than in `effectMiscValue`),
- `casterAuraSpell`, `targetAuraSpell`, `excludeCasterAuraSpell` and `excludeTargetAuraSpell`,
- `spell_linked_spell`, both ways,
- `spell_pet_auras`, from `spell` to the `aura` it puts on the caster's pet (Wildwalker's Bestial
  Wrath, 803347, gives the pet 803349).

**Each spell.** Spell.dbc's row, with the server's changes (below), under the server's `SpellEntry`
names (DBCStructure.h), first letter lowered, from `extract/spellEntry.ts`. Effect fields are arrays of 3,
`spellFamilyFlags` three 32-bit numbers, and `effectSpellClassMask` one such array per effect.
English strings only, and fields at zero are left out. Alongside the indices, `castTime`
(SpellCastTimes.dbc), `duration` (SpellDuration.dbc), `range` (SpellRange.dbc) and `radius`
(SpellRadius.dbc) are looked up when those files are there, `icon` is the icon's name from
SpellIcon.dbc (its PNG is `icons/<name in lower case>.png`, written by the icon step), and
`text` is the planner's tooltip.

**The server's changes.** The client's files can be behind the server, which corrects spells for
players as they log in. `ClientData.applyServerSpells` does the same before anything reads a spell,
so it reaches every file, item texts and talents included: a `spell_dbc` row replaces the client's
row, or adds a spell the client lacks, keeping the client's name, rank and texts where the row has
none; then `coa_client_spell_description` gives the description, and the buff text unless it's
empty. What the server's C++ changes when it loads a spell isn't in `spells` (Bolstered Form
still reads +30% armor there): talents' effects and auras.json have those, from the tables in
`extract/talents.ts` (`CONTRACTS`, `SCRIPTED_AMOUNTS`) and `extract/raidAuras.ts`, kept by hand.
Until `SPELL_SCHEMA_VERSION` 2, `spells` was the client's rows alone.

**Modifier targets.** `spellAffects` holds CoAC's SpellAffect.dbc rows whose `modifier` is a
spell in the file, as `{ modifier, affected }`. When one of the modifier's effects is a spell
modifier (`ADD_FLAT_MODIFIER`, `ADD_PCT_MODIFIER`) with no class mask, the server makes it change
`affected` instead, or every rank of the spell starting the chain `-affected` when that's below
zero (`SpellInfo::IsAffectedBySpellMod`); a modifier with several rows changes each. The rows say
nothing of which effect: every maskless modifier effect of that spell counts. Without the file the
key is left out.

**Server rows.** `server` holds the world database's rows for those spells, comments dropped. A
negative spell ID in a table stands for every rank (`spell_ranks`), so a row is kept when any rank
of its spell is in the file.

| Key | Table |
|---|---|
| `bonus` | `spell_bonus_data` |
| `proc` | `spell_proc` |
| `procEvent` | `spell_proc_event` |
| `scripts` | `spell_script_names` |
| `linked` | `spell_linked_spell` (either side) |
| `petAuras` | `spell_pet_auras` (either side): `pet` 0 is any pet |
| `groups` | `{ members, rules }`: every row of each `spell_group` with a spell here (and the groups it names with a negative ID), and their `spell_group_stack_rules` |
| `overrides` | `spell_dbc`, already in `spells`: columns at zero or empty left out, and of the text columns only `_Lang_enUS` |
| `ranks` | `spell_ranks`, so negative IDs can be read |
| `customAttributes` | `spell_custom_attr`: `attributes` is a mask of the server's `SPELL_ATTR0_CU_*` flags (`SpellInfo.h`). SpellMgr sets more in code, which aren't here |

**Class tables.** Seven keys come from C++ headers in the server source rather than the world
database (`extract/classTables.ts`). Every class's rows are kept, each under its struct's
field names in camelCase, with the struct's default where a row leaves a field out, enum values
as their names (`"Cast"`, `"AuraStacks"`), and bools as booleans. A header the checkout lacks leaves its key out.

| Key | Header and array |
|---|---|
| `classSpells` | `ClassSpells` in `AscensionCustomClassData.h`: `{ classId, requiredLevel, spellId }`, the spells a class learns by level |
| `trainerOffers` | `Offers` in `modules/mod-spellbook/src/SpellbookOfferData.h`: `{ classId, requiredLevel, firstSpellId, spellId }`, the spells a class trainer offers (the Ranger's Weapon Crafts among them); `firstSpellId` is the rank it upgrades, 0 for a first rank |
| `progression` | `Ranks` in `AscensionSpellProgressionData.h`: `{ classId, firstSpellId, spellId, requiredLevel }`, each rank of a class's spell |
| `resources` | `AscensionCustomResourceData.h`: `displays` (`ResourceDisplays`), `thresholds` (`ResourceThresholdRules`), `gains` (`ResourceGainRules`), `nativePowerGains` (`NativePowerGainRules`) and `costs` (`ResourceCostRules`) |
| `rotationRules` | `CoARotationAssist::Rules` in `CoARotationData.h`, struct `Rule` in `CoARotationAssist.h`: `{ specialization, spell, when, argument, threshold, selfOnly }`, the one-button `.rotation` command's priority list, each spec's rows in order (see `schema/spellSchema.ts` for when each condition holds) |
| `talentReplacements` | `TalentReplacements` in `AscensionTalentReplacementData.h`: `{ classId, specId, parentSpellId, originalSpellId, ranks: [{ spellId, requiredLevel }], requiresAura?, minAuraStacks? }`, a talent that swaps a spell the class has for another, by level (spec 0 is every spec). Ranks with spell 0 are left out, and `requiresAura` and `minAuraStacks` are there only on rows that set them |
| `taughtAbilities` | `TaughtAbilities` in `AscensionTaughtAbilityData.h`: `{ classId, specId, requiredLevel, parentSpellId, spellId }`, a spell that teaches another to a spec from a level |

**Spells the scripts cast.** The server's C++ scripts (`src/server/coa`) cast spells no table or
Spell.dbc field leads to, such as the Rage a Primalist's Geode Barrage gives
(`extract/scriptSpells.ts`). Every `.cpp` and `.h` there, and every `Ascension*` one in the core's
combat folders (`GAME_DIRS`, such as `src/server/game/Spells`), is read with its comments
stripped, and every whole number of 5 to 7 digits that Spell.dbc has is kept, with the files it's
in, but for those a constant names as an NPC, item, quest, sound or the like (`NPC_WAR_FALCON =
50393`) or a call takes as one (`SummonCreature(50171, ...)`, `SendPlaySpellVisual(10290)`). Left
out are the class-table headers above, whose IDs come in through those keys, and
the files in `NOT_COMBAT`, whose numbers are creature, display, item or checkpoint IDs, mount and
pet spells, or the server's tests: many of them are also spell IDs, and together they would add
about 10,000 spells no simulator casts. A spell another file names still comes in. They're listed
under `server.scriptSpells` as `{ spellId, files }`, by spell ID, files relative to
`src/server/coa` (`../game/Spells/AscensionPooledVitality.h` for one of the core's). Because Spell.dbc's IDs are dense, some numbers that aren't spells (a timer, a
mask) pass the filter: the file says which spells the scripts name, not which they cast.

These tables arrive with the world database: the first update after they were added rebuilds it on
its own. SpellCastTimes.dbc is new too, so cast times need one update that reads the client
(`npm run update` without `--no-client`).

## Aura export (for raid planners)

The extract also writes `data/auras.json` for raid planners (Vanguard): every buff and
debuff the classes put on units, with the server's rules for which of them stack. The shape is in
`schema/auraSchema.ts`, built by `extract/raidAuras.ts`. Like `spells.json` it needs the
client data, so `npm run update -- --no-client` doesn't write it.

- `auras`: one per spell, by its first rank (`id`), at its rank at the level cap (`spell`). Each has
  its `kind` (buff, debuff or mixed), `target` and `targets` (self, pet, owner, ally, allyArea,
  party, raid, enemy, enemyArea), `range` and `radius` in yards, `duration` in ms (-1 lasts until
  cancelled), the server `groups` it's in, its `specific` slot (seals, auras, curses, stings...),
  whether several casters each keep one on a unit (`stacksFromSeveralCasters`), and its `effects`:
  each aura type by number and name, its value, who it lands on and a `category` (armorReduction,
  damageTaken, critTaken, hitTaken, hit, crit, haste...). An effect in an exclusiveSameEffect group
  names it in `sameEffectGroup`: of the effects in one such group on a unit, only the largest counts
  for each stat. Melee/ranged haste and spell haste are two stats, so neither cancels the other;
  `sameEffectGroup` in `schema/auraSchema.ts` lists which aura types share one.
- `providers`: the class, the specs and the talent behind each aura, and how: a class spell
  (`class`, `trainer`), a talent's spell or a spell it teaches (`talent`), a spec's taught spell or
  replacement (`taught`, `replacement`), cast by another spell (`proc`, `triggered`, `linked`, with
  `from`), or named by the class's C++ scripts on the server (`script`, only for spells in a spell
  group). A script provider beside another way its class gets the aura is how that way works
  (Frenzy's script beside the Frenzy talent, or Divine Fury's talent, whose debuff that script casts):
  it's folded into those providers, its files in their `scripts`. A script that casts the aura only while the player has a talent or spell names it in
  `SCRIPT_GATES` (Devotion of Khaz'goroth, Weaver Form, Vizier Form, Holy Water Tonic), so its
  provider has that talent and spec, or that class spell's level, with the gate in `from`. An aura a
  script keeps on those around the player, or around what a spell summons (a Pestilence on enemies, a
  Guardian's standard, a Witch Doctor's idol), or puts on a spell's target (Swiftshot's Precision
  Shot debuff), is listed by hand in `SCRIPT_CASTS` under the spell it
  comes from, and is `triggered` with that spell in `from` and the script in `scripts`; what the server
  changes in an aura when it loads goes in `SERVER_VALUE_PATCHES` and `SERVER_EFFECT_PATCHES`. Left out on purpose: script
  debuffs raising only their caster's damage (Volt, Barbed Stinger, Wickedness), those with no
  duration (Command: Ghouls, Felsworn's Sunder), and those of spells no class or talent gives. A spell
  cast "with value" gives the aura its own number, used where the aura's is a placeholder (0 or 1).
  The script
  providers left are class-wide: the Primalist pet abilities' scaling and the Templar's zone Tithes.
- `groups`: every row of `spell_group` with its `spell_group_stack_rules` rule, and the planner's
  scripted sets (negative IDs). For exclusiveSameEffect groups, `auraTypes` are the aura types the
  server counts: set for CoA's raid groups 2000180-2000184 (which count only party and raid auras,
  `areaOnly`), the commonest one among the group's spells for the others.
- `largestOnly`: the aura types the server never adds up, whatever the groups say: it takes the
  largest on the unit, within the whole type, each misc value (dispel type, mechanic) or each school
  (`per`), for positive values, negative ones or each side apart (`sign`). Healing taken, run speed
  and slows, debuff resistance, exclusive resistances and a few more; each has a `note` on how it
  combines with its neighbours. An effect on a largest-only side has `largestOnly: true`. The list is
  read by hand from the server's code (`extract/largestOnly.ts`, which names the call sites),
  so check it when the server's Unit.cpp changes how it totals auras.
- `clashes`: every pair of auras that can't both be on a unit, by a group rule or a specific slot.
  `sameCasterOnly` pairs clash only when one player casts both.
- `tracks`: each support spec's track (its free CharacterAdvancement choices), by tier: the
  `choiceGroup`, the `level` it opens at, and its two options. Each option has its talent, every
  spell it gives (its own, then those cast in turn, aura or not, with name, icon, text, cooldown,
  duration and groups) and its `family`: hit, crit, armor, haste, power, burstHaste, damageTaken or
  raidCooldown. `familyGroup` is the server's 2113xxx group when the option's spells are in it; the
  server leaves a few out (Banner of Swiftness, Knight's Song, Heartbreak), and those stack with
  the family's others. raidCooldown options leave Exhaustion (`lockout`) on their targets. The
  server keeps one pick per tier.
- `talentChoices`: the talent trees' either-or spots (two talents in one row and column), which the
  game's talent window lets a character learn one of.

A few aura values are the server's rather than Spell.dbc's: the support tracks' damage-taken
debuffs are changed when the server loads them (`SERVER_VALUE_PATCHES` in `raidAuras.ts`, with the
scripts that do it). The tracks' spells are followed four casts deep, through force casts too; the
other auras two.

The rules follow the server's `Aura::CanStackWith`, `SpellMgr::CheckSpellGroupStackRules` and
`SpellInfo::LoadSpellSpecific`. Left out: consumables, racials, items, and what totems and pets cast
as creatures. The extract logs the raid groups' spells no class gives.

## Troubleshooting

| Problem | Fix |
|---|---|
| `Cannot connect to the Docker daemon` | Start Docker Desktop and check WSL integration is on. |
| `checksum ... does not match baseline` | The download was interrupted. Run `npm run data:fetch` again. |
| `No server data in work/server` | Fresh checkout: run `npm run data:docker` once. |
| `has no database build` | Run the build step, `npm run data:build-db:docker`, or the whole `npm run data:docker`. |
| `No client data (missing ... in work/dbc)` | Extract the DBC files (Part 1). The extract still runs, without spell text and set bonuses. |
| `BAD ... wrong client version?` from `data:check-dbc` | The file came from a different client. Re-extract from the CoAC client. |
| `Permission denied` when running any `npm run` command | Check `which node npm` in WSL. If it shows `/mnt/c/...`, WSL is using the Windows installation of Node: install Node inside WSL (see setup) and run `npm install` again from WSL. Also keep the repository in your WSL home folder (`~`), not under `/mnt/c`. |
| `The path arrived as "C:Games..."` from `data:dbc` | The path wasn't quoted, so the shell removed its backslashes. Put it in double quotes. |
| `No MPQ archives found` from `data:dbc` | Point `--client` at the folder that contains `Data` (or at `Data` itself). |
| `Archive could not be opened` from `data:dbc` | Close the game client and any launcher, then try again. |
| A required file is `not found in any archive` | Check the `Not used` line: a CoAC archive with an unusual name may need adding to the load order. Tell a developer the archive names, or extract by hand (above). |
| A new `FAILED` update in the build output | Usually an upstream SQL problem. Check `work/cache/world/failed-updates.json`; if it touches items, loot or vendors, the data may be off until upstream fixes it. |

## Without Docker

With MySQL 8 installed locally, use the same steps with the non-Docker build:

```bash
npm run data
```

Pass connection settings in a MySQL option file with
`npm run data:build-db -- --defaults-file path/to/my.cnf`.
