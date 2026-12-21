# Shared site chrome: Masterwork, Hourglass and Vanguard

The three sites share one top bar, one help "About" section and one support panel, so a player moving
between them sees the same frame. This file is the spec. The Spellbook (data) session keeps it: changes go
through it, and it passes them on to all three.

Colours are the shared tokens all three sites already use (`--surface #171a21`, `--surface-2 #1f232c`,
`--border #2c313c`, `--text`, `--muted`, `--accent #f0c75e`).

## 1. Top bar

From left to right:

```
[logo] Name Rest   [site badges]   [site pages …]          [status] │ [sibling] [sibling] │ [?] [crest] [GitHub]
```

| Part | What | Notes |
|---|---|---|
| Logo and name | The site's own `favicon.svg`, then its name: **Masterwork** Gear Planner, **Hourglass** Raid Sim, **Vanguard** Raid Planner | Links to the site's front page. Unchanged. |
| Site badges | Site-specific labels, such as Vanguard's Alpha | Optional. |
| Site pages | The site's own pages, such as Masterwork's Planner, Items, Enchants, and its Add-on ↗ | Only this site's things. No links to the other two sites here. |
| Status | Site-specific status text, such as Masterwork's Phase or Vanguard's Masterwork data version | Optional. It starts the right-hand group (`margin-left: auto`). |
| Divider | `│` | Shown before the siblings, after a status if there is one. |
| Siblings | The other two sites' logos | See below. |
| Divider | `│` | |
| Help, crest, GitHub | `?` help button, then the CoAC crest, then GitHub | In this order on every site. |

The right-hand group has a 16px gap, as Masterwork's does now.

### Dividers

```css
.app-divider {
  flex: none;
  width: 1px;
  height: 24px;
  background: var(--border);
}
```

Use `<span className="app-divider" aria-hidden="true" />`.

### Sibling logos

- **Order:** always Masterwork, Hourglass, Vanguard, leaving out the current site. Masterwork shows
  Hourglass and Vanguard; Hourglass shows Masterwork and Vanguard; Vanguard shows Masterwork and
  Hourglass.
- **Image:** each repo keeps copies of all three logos at `public/sites/masterwork.svg`,
  `hourglass.svg` and `vanguard.svg`, copied from each site's own `public/favicon.svg`. Don't load
  them from the other sites, so one site being down or moved can't break the others' bars. When a site
  changes its logo, its session tells the Spellbook session, which updates the master copies in
  Spellbook's `sites/` and passes the new file on.
- **Markup:**

  ```tsx
  <a className="app-sibling" href={URL} target="_blank" rel="noopener noreferrer" aria-label="Hourglass Raid Sim, in a new tab" data-tip={TIP}>
    <img src={`${import.meta.env.BASE_URL}sites/hourglass.svg`} alt="" width={26} height={26} />
  </a>
  ```

  ```css
  .app-sibling {
    display: flex;
    opacity: 0.85;
  }
  .app-sibling:hover,
  .app-sibling:focus-visible {
    opacity: 1;
  }
  .app-sibling img {
    width: 26px;
    height: 26px;
  }
  ```

  26px matches the CoAC crest (`.app-crest`).

- **Tooltips:** use this text on every site, in the two-line `data-tip` form (heading, then text):

| Site | URL | `data-tip` |
|---|---|---|
| Masterwork | `https://fourcourtjester.github.io/CoAC-Masterwork/` | `Masterwork Gear Planner\nPlan a character's gear, talents, buffs and consumables for Conquest of AzerothCore. Opens in a new tab.` |
| Hourglass | `https://fourcourtjester.github.io/CoAC-Hourglass/` | `Hourglass Raid Sim\nSim a build's damage from its Masterwork share link. Opens in a new tab.` |
| Vanguard | `https://fourcourtjester.github.io/CoAC-Vanguard/` | `Vanguard Raid Planner\nPlan a raid's groups and see which buffs and debuffs it brings, misses or doubles up. Opens in a new tab.` |

Site-specific deep links, such as Masterwork's "Sim this build" button into Hourglass, stay where they
are. Only the generic links to the other sites move into the top bar.

### Help, crest and GitHub

| Button | `aria-label` | `data-tip` |
|---|---|---|
| `?` (question icon, 20px) | `Help and about` | `Help and about` |
| CoAC crest (26px, hotlinked from coa-core.org as now) | `Conquest of AzerothCore's site, coa-core.org` | `Conquest of AzerothCore (coa-core.org)` |
| GitHub (22px) | `Source code on GitHub` | `Source code on GitHub` |

Every site has the help button and dialog.

### Narrow screens

- **640px and under:** hide the status text and the name's rest ("Gear Planner"), and tighten the
  gaps to 8px, as Masterwork does. The siblings stay: they take less room than text links.
- **400px and under:** hide the siblings, both dividers, the crest and GitHub, leaving the help
  button. The help dialog links all of them.

## 2. Help dialog: About

There is no site footer. What a footer would hold goes in the help dialog's first section, headed
**About \<Site>**. The dialog's title is `How to use <Site>`.

The About section's list, in this order:

1. **What the site is.** One or two site-specific lines, as each has now.
2. **Fan project.** The same text on every site:

   > \<Site> is a fan project, not made or endorsed by the Conquest of AzerothCore team or Blizzard.
   > For the game itself (accounts, downloads, news) go to [coa-core.org](https://coa-core.org/).

3. **Companion sites.** The same text on every site, leaving out the current site:

   > It's one of three companion sites: [Masterwork](…), the gear planner; [Hourglass](…), the raid
   > sim; and [Vanguard](…), the raid planner.

4. **Code and licence.** The same text on every site:

   > Its [source is on GitHub](REPO_URL) under the MIT licence. That covers only the code: the game's
   > data, names and art belong to the CoAC team and Blizzard.

5. **Site-specific credits, if any.** Hourglass:

   > Its simulator is built on wowsims (MIT licence). Game icons are shown from Masterwork.

6. **Report a problem.** The same text on every site:

   > Something wrong or missing? [Report a problem](ISSUES_URL).

The site's how-to sections follow.

## 3. Support panel

The Sponsor and Ko-fi buttons live only in a support panel: a side box beside the site's main content.
They appear nowhere else (no footer, no other page).

### The panel

```tsx
<section className="side-box" aria-label="Support <Site>">
  <h3>Support <Site></h3>
  <div className="side-box-buttons">
    <a className="support-button sponsors" href={SUPPORT_LINKS.sponsors} target="_blank" rel="noopener noreferrer">
      <Icon name="heart" /> Sponsor
    </a>
    <a className="support-button kofi" href={SUPPORT_LINKS.kofi} target="_blank" rel="noopener noreferrer">
      <Icon name="mug" /> Ko-fi
    </a>
  </div>
</section>
```

```css
/* Masterwork's side box: dashed, tinted toward the accent, a little see-through. */
.side-box {
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 4px;
  padding: 6px 12px;
  border: 1px dashed color-mix(in srgb, var(--border) 85%, var(--accent));
  border-radius: 8px;
  background: color-mix(in srgb, var(--surface) 70%, transparent);
}

.side-box h3 {
  margin: 0;
  font-size: 0.72em;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--accent);
}

.side-box-buttons {
  display: flex;
  gap: 8px;
}

/* Filled in each service's own colour, deep enough for white text (5.05:1 and 4.56:1). */
.support-button {
  flex: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 5px 12px;
  border: 0;
  border-radius: 6px;
  color: #fff;
  font-size: 0.88em;
  font-weight: 600;
  text-decoration: none;
}

.support-button.sponsors {
  background: #bf3989;
}

.support-button.kofi {
  background: #1a7db0;
}

.support-button:hover {
  filter: brightness(1.12);
}

.support-button:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}

.support-button .ui-icon {
  color: inherit;
}
```

`SUPPORT_LINKS` is the same on every site: `https://github.com/sponsors/FourCourtJester` and
`https://ko-fi.com/fourcourtjester`. The heart and mug are the sites' own drawn icons.

### Where it goes

| Site | Place |
|---|---|
| Masterwork | Under the changelog, at the bottom of the left column (as now). |
| Vanguard | Under the changelog, beside the coverage strip (as now). |
| Hourglass, sim page | Under the raid sim settings. |
| Hourglass, front page | A panel on the left of the class index. |

## 4. No footer

None of the sites has a page footer. Hourglass's front-page footer goes:

- its Sponsor and Ko-fi buttons move to the support panel;
- Source and Report a problem move to the help dialog's About section (GitHub is also in the top bar);
- its fan-project and credits text moves to the About section.
