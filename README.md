# KurumiNotes Web

A client-side web edition of **[KurumiNotes](https://github.com/ShizuNyanUwU/KurumiNotes)** for *Princess Connect! Re:Dive*. Runs entirely in the browser using **SQLite WASM (`sql.js`)**, **Brotli WASM (`brotli-wasm`)**, and **IndexedDB** caching — no backend server required.

- **Repository:** https://github.com/ShizuNyanUwU/KurumiNotesWeb
- **Based on:** https://github.com/ShizuNyanUwU/KurumiNotes

## Features

### Database Management
- Downloads the compressed JP (Ninon) database directly from `roboninon.win` and caches it in IndexedDB for instant offline access.
- Automatic background version check on startup with a non-blocking update prompt (**Update Now** / **Later**).
- Supports switching to JP / CN servers, importing local `.db` / `.db.br` files, configuring an optional CORS proxy, and customizing the Image CDN URL.
- Collapsible **Database Diagnostics** panel inside **Settings** to inspect and filter loaded SQLite tables.

### Characters & Skill Engine
- Filterable and sortable character list (position, attack type, element, 6★, release date, and stats).
- Extra search options: **Unit name only** (ignores actual name, kana, and ID) and **Excluding alt name** (strips parenthetical variant suffixes like `(New Year)` / `（サマー）`).
- Full uncropped 16:9 character card banners with 6★ / 3★ art toggle.
- Customizable **App Icon** in **Settings** (defaults to **Kurumi (Stage)**, switchable to any character icon with instant favicon & sidebar sync).
- Complete stat calculator (level, rank, star, bond, equipment, UE1/UE2, EX skill, and derived EHP / crit / TP stats).
- Full modern JP skill action parser (`Values` / `Formulas` / `Original` expression modes), including:
  - Flat vs percentage `DamageCutAction` (`d1 = 4/5/6` vs `1/2/3`) and percentage `AuraAction` (`v1 = 3`).
  - Dynamic mark IDs (`2000..2999`), modern conditional triggers, environments (`Thundering`, `Magic Dust`, `Absolute Ice`, `Cursed Flame`), and modern JP action types (`29, 81, 82, 111, 114–116, 118, 121–125, 128–130, 132–134` plus boss types).
  - Full target resolution including elemental targets (`Fire`/`Water`/`Wind`/`Light`/`Dark`), exclude-self variants, lowest DEF/MDEF, and mark-state targets.
- Attack patterns annotated with **Initial** and **Loop** segments.
- Character Profile, Rank Analyze, and Summoned Minions views.

### Equipment, Drop Finder & Rank Comparison
- Equipment stats, enhance slider, recursive Craft Recipe Tree, total base material aggregation, and character usage list.
- Multi-item Drop Quest Finder with `AND` / `AND-OR` / `OR` matching across Normal / Hard / Very Hard stages.
- Side-by-side Rank Comparison table with sorting, filtering, and quick rank swap.

### PvE Modes & Event Calendar
- **Clan Battle:** Season history and phase boss breakdowns with **64-bit safe Boss HP** (avoids 32-bit `Int` overflow above `2.14B` HP) and accurate **multi-target DEF / MDEF** from `enemy_m_parts`.
- **Enemy Inspector:** Wave switcher, multi-target parts breakdown, attack patterns, enemy skills with UB cooldown badges, summoned minions, and ailment resistances (`1..100`).
- **Dungeon:** Includes rotating-form `dungeon_pattern_battle` (`quest_type = 6`) bosses such as **EX6 Poseidon** (5 forms) and **EX7** (4 seasonal forms).
- **Secret Dungeon**, **Hatsune Events** (including revival titles), and **SP Events** (`SRE Raid`, `Legion War`, `Kaiser Insight`).
- **Event Calendar:** Monthly grid honoring the `05:00` daily reset rule, modern JP campaign categories, event type filters, selected day details, long-running/permanent strip, and live countdown timers.

### Localization, Theme & PWA
- English, Japanese, Simplified Chinese, and Korean UI & skill localization.
- Light / Dark / System theme, responsive desktop collapsible sidebar, and mobile bottom navigation.
- Installable Progressive Web App (`vite-plugin-pwa`).

## Tech Stack

- React 19 + TypeScript (strict) + Vite 6
- Tailwind CSS v4 + Lucide Icons
- React Router v7 (`HashRouter`) + Zustand
- `sql.js` (SQLite WASM) + `brotli-wasm`
- `vite-plugin-pwa` + Vitest

## Local Development

```bash
npm install
npm run dev
```

Available scripts:

```bash
npm run typecheck   # Strict TypeScript type checking
npm run test        # Run Vitest unit tests
npm run build       # Build production bundle to dist/
npm run preview     # Preview production build locally
```

## Static Deployment

Vite is configured with `base: './'`, so `dist/` can be deployed directly to GitHub Pages, Cloudflare Pages, Netlify, or any static host:

1. Run `npm run build`.
2. Deploy the contents of `dist/`.

## Optional CORS Proxy (JP / CN Servers)

`redive.estertion.win` and `wthee.xyz` do not send browser CORS headers. To enable direct downloads for JP / CN in the browser:

1. Deploy `worker-proxy/cloudflare-worker.js` to Cloudflare Workers.
2. Enter your worker URL (e.g. `https://your-worker.workers.dev/?url=`) in **Settings → CORS Proxy URL**.

## License & Disclaimer

Licensed under the [Apache License 2.0](http://www.apache.org/licenses/LICENSE-2.0.txt).

This is an unofficial fan-made application. All game assets and data associated with *Princess Connect! Re:Dive* belong to Cygames, Inc.
