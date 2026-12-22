# Spellbook

The shared game data for the Conquest of AzerothCore fan sites Masterwork, Hourglass and Vanguard:
the extraction (`extract/`), the schema the sites code against (`schema/`), and the generated data,
icons and talent backgrounds. Each site pins a tagged version as a git submodule at
`coac-spellbook/` and reads the data from it. The shared images and CSS (`icons/`,
`talent-backgrounds/`, `sites/`, `css/tokens.css`) are published on Pages from `main`, and the
sites link to them at `https://fourcourtjester.github.io/CoAC-Spellbook/`; there is no landing page.
See `docs/updating-data.md` for the pipeline.

This session (CoA-Spellbook) owns the extraction, the schema and the shared images and colours. The three site
sessions own their apps, and each moves its data pin when it is ready.

## Data releases

- The user runs the full update locally (`npm run update`); it needs the game client and Docker.
  Claude's sessions can't: no client and no Docker. Code changes to the extraction can be tested
  with `npm test`, and the data refreshed on a branch with `npm run update -- --no-client` when the
  client data isn't affected.
- `npm run data:check` checks the data against the schema and that nothing local is tracked. CI
  runs it, with the tests and the typecheck, on every push.
- Every data refresh merged to `main` is tagged `data-<dataVersion>` by the Tag workflow. That tag
  is the ref the sites pin their `coac-spellbook/` submodule to. After a refresh is tagged, tell
  each site session the new tag is out, and what players will notice.

## Schema changes

- **Additive by default.** New fields and files don't bump a schema version; old readers ignore
  them.
- **Breaking changes** (a renamed or removed field, a changed meaning) bump `SCHEMA_VERSION` in
  `schema/schema.ts` (or `SPELL_SCHEMA_VERSION` / `AURA_SCHEMA_VERSION` for spells and auras).
  Before merging one, message all three site sessions: what changed and how to adapt.
- Pages serves the latest `main`, not a site's pinned tag, so don't rename or remove an icon,
  logo or colour token a site may still link to: add new ones beside it.
- `schema/` also holds the helpers every site shares (game text, random enchants, consumable
  icons, talent choice pairs). Keep them free of any one site's code.

## Never in git

Client DBC files, `work/` (the server clone, world cache, client files, probe output and
`local.json` live there), dumped client UI. `npm run data:check` fails if any are tracked.

## Commits

- Commits are authored by the owner, with Claude as co-author. Before the first commit in a session,
  set the repo's git identity:
  `git config user.name "FourCourtJester"` and
  `git config user.email "1457856+FourCourtJester@users.noreply.github.com"` (the GitHub no-reply
  address; never use the owner's real email). Keep the `Co-Authored-By: Claude …` trailer.
- Work goes on a branch and reaches `main` through a pull request.

## Other sites

- Masterwork (CoA-Masterwork), Hourglass (CoA-Hourglass) and Vanguard (CoA-Vanguard) each have their
  own Claude session. They send requests for new fields, fixes or exports here. When one of them
  needs to hear from this one, message its session directly (`send_message`) if you can.
- If you can't reach it yourself, put the message in a copyable code block in your reply for the
  user to pass on. Don't write a separate file or panel for it.
- Masterwork stays the peer for planner and share-link questions; Hourglass's import follows
  Masterwork's share links, not this repo.
