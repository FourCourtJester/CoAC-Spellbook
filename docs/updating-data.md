# Updating the item data

How to refresh the planner's data when the CoA server or client changes. There are two inputs:

| Input | Where it comes from | When to refresh |
|---|---|---|
| Server data (items, loot, vendors, quests) | The CoA server repository, fetched automatically | After a server update (a new `live-*` tag) |
| Client data (spells, enchantments, item sets, crafting) | DBC files you extract from your CoA client | After a client patch |

Both end up in `public/data/items.json`, which is the only file the app reads.

## One-time setup

You need these on your computer (on Windows, run everything from WSL):

- **Node.js 22 or newer** and **Git**.
- **Docker Desktop**, with WSL integration turned on (Docker Desktop → Settings → Resources →
  WSL integration). The pipeline runs MySQL in a container, so you don't install MySQL itself.
- **Ladik's MPQ Editor** (Windows, free), only for extracting client files:
  <http://www.zezula.net/en/mpq/download.html>

Then, in the repository:

```bash
npm install
```

## Part 1: Extract the client DBC files

Do this once, and again whenever the CoA client is patched. Skip it otherwise: the files stay in
`data/dbc/` between runs.

1. **Close the game.** MPQ Editor can't open archives the client has locked.
2. Open MPQ Editor and open the CoA patch archive from your client's `Data` folder. CoA's changes
   live in the patch with the **highest letter or number** (for example `patch-z.MPQ`); stock files
   are in `common.MPQ`, `expansion.MPQ` and `lichking.MPQ`. Patches override base archives, so
   always take a file from the highest patch that has it.
3. In the archive, go to `DBFilesClient\` and extract these files:

   | File | Required | Used for |
   |---|---|---|
   | `Spell.dbc` | yes | spell text, crafting |
   | `SkillLineAbility.dbc` | yes | crafting professions |
   | `SpellItemEnchantment.dbc` | yes | socket bonuses, random enchants |
   | `ItemRandomProperties.dbc` | yes | random enchant rolls on crafted gear |
   | `ItemSet.dbc` | yes | set bonuses |
   | `ItemRandomSuffix.dbc` | optional | random suffix rolls |
   | `RandPropPoints.dbc` | optional | random suffix stat values |
   | `SpellDuration.dbc` | optional | durations in spell text (otherwise shown as "?") |
   | `SpellRadius.dbc` | optional | radii in spell text |
   | `ChrClasses.dbc`, `ChrRaces.dbc` | optional | class and race pickers |
   | `Talent.dbc`, `TalentTab.dbc` | optional | talents |
   | `gtCombatRatings.dbc`, `gtOCTClassCombatRatingScalar.dbc` | optional | rating conversions |

   If a file isn't in the highest patch, look in the next one down, then in the base archives.
4. Put the files in `data/dbc/` in the repository (create the folder if needed). From WSL, your
   Windows drives are under `/mnt/c/...`, for example:

   ```bash
   mkdir -p data/dbc
   ```

   ```bash
   cp /mnt/c/Users/YOU/Desktop/DBFilesClient/*.dbc data/dbc/
   ```

5. Check them:

   ```bash
   npm run data:check-dbc
   ```

   Every required file should say `ok`. `BAD ... wrong client version?` means the file has an
   unexpected layout: make sure it came from the 3.3.5 CoA client.

**Never commit these files.** They are the game client's data; `data/dbc/` is in `.gitignore`.
Only the generated `public/data/items.json` is committed.

## Part 2: Rebuild the data

1. Start Docker Desktop.
2. Run the whole pipeline:

   ```bash
   npm run data:docker
   ```

   This takes about 10–15 minutes. It runs three steps, which you can also run one at a time:

   | Step | Command | What it does |
   |---|---|---|
   | Fetch | `npm run data:fetch` | Downloads the newest `live-*` tag of the CoA server repository into `data/server` (only the parts needed) and verifies the world database package. |
   | Build | `npm run data:build-db:docker` | Starts MySQL in Docker, imports the world package, applies every SQL update and module in the server's own order, and dumps the tables the extractor needs into `data/cache/world`. |
   | Extract | `npm run data:extract` | Reads those tables plus `data/dbc/`, applies `config/content.json`, and writes `public/data/items.json`. |

   Extract alone takes under a minute, so after changing only `config/content.json` you just rerun:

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
   failures are listed in `data/cache/world/failed-updates.json`.

4. Spot-check in the app:

   ```bash
   npm run dev
   ```

   Open the printed address and look up a few items you know from the game.

5. Commit and push the regenerated data (and any config changes):

   ```bash
   git add public/data reports config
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

## Part 3: Changing what's included (phases)

Everything about which content counts as live is in `config/content.json`. The ones you will
change most:

- **`currentPhase`**: the phase the site shows. When Zul'Gurub opens, set it to `2`.
- **`phases`**: the list of phases, with `levelCap` (highest required level) where it changes.
- **`maps`**: the phase of each zone, dungeon and raid. Move a raid's `phase` to open it.
- **`difficultyPhases`**: when Heroic (`1`), Mythic (`2`) and Ascended (`3`) drops become available.
- **`sourcePhases`**: pins one source, written `"type:id"`: for example `"vendor:14921": 2`
  (a vendor), `"drop:6109": 90` (a creature's loot), `"quest:8745": 4` (a quest).
- **`vendorLists`**: vendor lists that NPCs open through a menu (Mark of Triumph, token exchanges),
  with a name, the NPCs that open them, and a phase.
- **`pvpPhase`** and **`pvpStats`**: PvP gear (honor rank, or any stat in `pvpStats` such as
  resilience) goes to `pvpPhase`. Set `pvpPhase` to the live phase to include PvP gear.
- **`excludeReferences`**: shared loot tables to ignore (for example 24003, the stock Outland
  greens).
- **`includeItems`** and **`excludeItems`**: item IDs to always include or always leave out.

To preview a phase without editing the file:

```bash
npm run data:extract -- --phase 2
```

That writes `public/data` too, so run plain `npm run data:extract` again before committing.

### Finding things that are missing

After each extract, `reports/unplaced-sources.json` lists sources the data can't place, with the
items that are missing because of them, biggest first. Typical entries:

- A vendor list with no name (`"source": "vendor:9480531"`): a menu-driven vendor. Add it to
  `vendorLists` with its phase.
- A creature the data can't place: add `"drop:ENTRY": PHASE` to `sourcePhases`.

## Troubleshooting

| Problem | Fix |
|---|---|
| `Cannot connect to the Docker daemon` | Start Docker Desktop and check WSL integration is on. |
| `checksum ... does not match baseline` | The download was interrupted. Run `npm run data:fetch` again. |
| `has no database build. Run npm run data:build-db first` | Run the build step (or the whole `npm run data:docker`). |
| `No client data (missing ... in data/dbc)` | Extract the DBC files (Part 1). The extract still runs, without spell text and set bonuses. |
| `BAD ... wrong client version?` from `data:check-dbc` | The file came from a different client. Re-extract from the CoA client. |
| MPQ Editor won't open the archive | Close the game client and any launcher, then try again. |
| A new `FAILED` update in the build output | Usually an upstream SQL problem. Check `data/cache/world/failed-updates.json`; if it touches items, loot or vendors, the data may be off until upstream fixes it. |

## Without Docker

With MySQL 8 installed locally, use the same steps with the non-Docker build:

```bash
npm run data
```

Pass connection settings in a MySQL option file with
`npm run data:build-db -- --defaults-file path/to/my.cnf`.
