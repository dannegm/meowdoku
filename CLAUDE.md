# CLAUDE.md

## What meowdoku is

Mobile-first logic puzzle: one cat per row, column and color region; cats never touch, not even
diagonally. 100 levels from 5×5 to 15×15. Spanish UI (tú-form, never voseo), English code. Vite +
React SPA on Vercel, installable PWA, dark mode by default. Progress is local only (`localStorage`).

## Commands

pnpm, Node 24: `pnpm dev`, `pnpm build`, `pnpm preview`, `pnpm format`, `pnpm levels` (regenerates
`src/constants/levels.json`; deterministic, and changing it invalidates saved progress: bump the progress key and map old ids in `helpers/migrate.js`). Difficulty
rules per size (region shapes, minimum hard deductions) live in `scripts/generate-levels.mjs`.

## Development process

The owner tests manually: never self-verify (no builds, tests, browsers or screenshots). State what
changed and what to test. The owner stages and commits unless they say otherwise for a given task.

## Conventions

- Plain JS/JSX, `export const`, kebab-case files, `@/` alias, `$` prefix for refs.
- `cn()` with objects (no ternaries or template-literal classes), runtime values through CSS vars,
  `size-X` for squares, semantic color tokens, `data-block` on important blocks.
- Base UI primitives in `src/ui/`, Phosphor icons, TanStack Router (code-based).
- Casual but minimal look: flat surfaces, no decorative borders, shadows or glows. Keyframes in
  `css/animations.css` (reduced motion is honored), Fredoka titles and Nunito body. The cat and the X
  are original SVGs (`components/cat-icon.jsx`, `components/mark-icon.jsx`). The 15 cat coats live
  in `constants/cats.js`; `helpers/cats.js` only offers a tile the cats that contrast with it.
- Winning shows `components/game/celebration.jsx` (time summary); the player decides when to move on.
- Red is reserved for wrong cats (broken rule or not in the solution), so the palette has no red.
- Local settings through `services/settings.js` + `useSettings(path, default)` (ported from
  `../tabs`). In the console: `settings.set('colorblindMode', true)`.

## Layout

- `helpers/solver.js`: deduction engine, shared by `scripts/generate-levels.mjs` and the hints. It
  must stay import-free so Node can load it. Every deduction is sound, so each level that the
  generator accepts has one solution and needs no guessing.
- `helpers/hints.js`: hints never point at the cell where a missing cat goes.
- Colors must work for color-blind players: `helpers/region-colors.js` recolors each level at load
  (the color digits in `levels.json` only identify regions) and the board spreads them apart, with rounder
  corners, when the `colorblindMode` setting is on (off by default, toggled in `/settings`).
- Palettes (`constants/palettes.js`, custom one in `customPalette`) recolor the 15 region slots
  through the `--region-N` and `--region-ink-N` CSS variables set by the theme provider
  (`helpers/palette.js`). `ui/color-selector.jsx` is ported from `../bins`.
- `hooks/use-board-gestures.js`: tap = X, double tap = cat, drag = paint or erase X.
- `hooks/use-game.js`: board state (string of `.`, `x`, `c`), undo, persistence, stars and the
  `autoMark` setting.
- `helpers/daily.js`: daily levels come from `constants/daily-levels.json` (366 of any size, none a
  turn or mirror of a numbered one; `pnpm levels:daily`), chosen by the local date; they record in
  `progressV3.daily`, not in `completed`.
- `helpers/unlock.js`: the home shows 6 levels at first and 3 more per 3 solved (random mode draws
  from all 99 regular ones). Level 100 (`boss`) opens once the other 99 are solved.
- Numbered levels are 9 per size plus the final one; `pnpm levels` keeps the stored ones and only
  builds what is missing.
- Random mode is `/level/$id?random=true`: the next level is another draw among the 100.
- Each difficulty has a color (`tone` in `helpers/levels.js`, `--tier-*` in the theme).
- `helpers/stars.js`: 3 stars, minus one for hint or solution seen and one for going over `parTime`.
- `helpers/backup.js`: progress export and import (import merges, never removes). Keep its `KEY` in
  step with the progress key.
- `public/icons/`: PNG icons rendered from `favicon.svg` (full-bleed square background).
