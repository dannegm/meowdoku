# CLAUDE.md

## What purrdoku is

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
  are original SVGs (`components/cat-icon.jsx`, `components/mark-icon.jsx`). The cat coats live
  in `constants/cats.js`; `helpers/cats.js` only offers a tile the cats that contrast with it.
- Birthdays (`helpers/party.js`): `CatIcon` puts a party hat on Pan on May 17 and on Haku on
  December 19, and on every cat on April 1 and December 31. Pan's red hat is the one red allowed.
- On February 22 Skibidi, and on January 23 Dugui, wears an angel halo and is charged with love wherever it shows up.
  Opening the app that day adds it to the album if it was missing.
- `fluffy` cats (set in `constants/cats.js`) have long fur: locks on the head and muzzle outlines, with
  the patches taking the head's shape (`CatIcon`; the book's drawings don't have it).
- From 3:00 to 3:30 am, the cat's hour, playful cats hop, spin and flip (`hooks/use-cat-hour.js`).
- On the light theme, by day (6am to 6pm) iris pupils are slits; by night every cat is awake, except
  the sleepy ones from 10pm to 6am, and turning on the light theme 3 times in the album makes the sleeping
  ones complain; the sleepy ones among them lose their love.
- `helpers/prank.js`: in the album, 7 quick taps on a playful cat make it flip belly up and back, and 3 on a
  grumpy cat make it bristle, tremble and growl, 4 on a flirty one let out hearts and purr, and one
  on a shy one sends it into hiding. 5 on a foodie serve it a taco, a donut or a concha.
  Stroking any album cat side to side makes it purr too (`helpers/petting.js`).
- 1 time in 30 a cat that lands right on a level sneezes and blows the X's around it
  (`helpers/sneeze.js`, `hooks/use-sneeze.js`; not asleep nor in the tutorial). In the album, 3 taps
  on the nose do it.
- Now and then a cat of the header or the album hides in a box until tapped (`helpers/box.js`).
- A grumpy cat, and the ones with `temper` (Dugui, Tomás), show up serious 3 times out of 10
  (`CatIcon`). In the album, half the runs of taps on a `temper` cat end in its anger.
- 2 times out of 10, Haku shows up next to Pan (header, boards and album, where it leaves its own
  card empty): `helpers/duo.js`, `components/cat-duo.jsx`. Each meeting is a scene: Pan serious, Pan,
  Haku or both in love, or both asleep.
- 15 times out of 100, Haku carries its plush meerkat (`components/meerkat-toy.jsx`). A tap on the
  toy takes it for a moment and Haku looks sad (not on boards, where taps are the game's).
- Haku's right ear (left on screen) has a small bite (`leftEar` in `constants/cats.js`, also read
  by the book; `favicon.svg` and its PNGs have it drawn in).
- From 10pm to 6am (6pm to 10am for the sleepy ones) every cat but the playful ones sleeps (`helpers/sleep.js`, applied by `CatIcon`). A tap
  wakes one for 3 seconds.
- Winning shows `components/game/celebration.jsx` (time summary); the player decides when to move on.
- Red is reserved for wrong cats (not in the solution, so a right cat next to a wrong one stays right), so the palette has no red.
- Renamed from meowdoku: the folder and the storage key `meowdoku:settings`
  keep the old name (the domain is purrdoku.axolote.me); don't change the key, it holds the progress.
- Bots and headless browsers see `pages/bot.jsx` instead of the app (`components/app/bot-guard.jsx`,
  preview at `/bot`); `helpers/agents.js` decides, shared with `api/visit.js`.
- Link previews use the tags in `index.html` and `public/og.png` (`node scripts/og-image.mjs`);
  no `og:url`, so shared links keep their `t`. `/credits` has the privacy note: keep it true to
  what `api/visit.js` records.
- `/credits` shows Pan, Haku and Krys; its drawings (`public/credits/`) are written by
  `book/build.mjs`, so edit them there (`cover.png` and `duo.png`, only with `pnpm book`).
- `/qr?t=ig` is the link for Instagram. Visits to `/qr` are counted in Supabase (schema
  `purrdoku`, `db.sql` + `migrations/`; env in `.env`), and `/stats` shows them behind a key that
  lives in `purrdoku.admin`. Name new codes in `constants/tracking.js`.
  Opening the app any other way counts once per tab as `direct` (shown as an empty `t=`);
  `pnpm dev` records nothing.
  Visits go through `api/visit.js`, which adds country, city (Vercel headers), browser, system and
  a bot flag (bots only count in their own figure); the IP is never stored.
- The book's QR codes point to `/qr?t=b1` (`b1` = book, first edition), which redirects home; keep
  that route and the code, since printed copies can't change.
- `/qr?t=b1` also sets `bookOwner`: the home then has a tab with the book's levels
  (`BOOK_LEVELS`, read from `book/puzzles.json`, ids `b1`–`b100`, all open). The flag travels in the
  progress backup, and `/settings` can scan the book's QR (the installed app on iOS doesn't share
  storage with Safari).
- The home links `/book` (`constants/book.js`); `pnpm book` writes `public/purrdoku.pdf`, a
  free sample (one puzzle per size) that ends with a QR to `/getbook`, which goes to
  `BOOK.amazonUrl` (`/book` while it is empty) and counts as `gb`.
  Book owners (`bookOwner`) download instead `public/purrdoku-completo.pdf`, also from `pnpm book`:
  the digital copy, which invites to buy the printed one where that has the app QR.
- Local settings through `services/settings.js` + `useSettings(path, default)` (ported from
  `../tabs`). In the console: `settings.set('colorblindMode', true)`.

## Book

The printed book (Purrdoku) is generated by `book/build.mjs` from the app data. Before touching it, read
`book/CLAUDE.md` and `book/README.md`.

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
  `progressV4.daily`, not in `completed`.
- `helpers/unlock.js`: the home shows 6 levels at first and 3 more per 3 solved (random mode draws
  from all 99 regular ones). Level 100 (`boss`) opens once the other 99 are solved.
- Numbered levels are 9 per size plus the final one; `pnpm levels` keeps the stored ones and only
  builds what is missing.
- The numbered levels never repeat the ones of the printed book (`book/puzzles.json`, frozen).
- Cat album (`/album`, `helpers/album.js`): `starter` cats (Pan and Haku) from the start. Each
  correct cat of the daily level draws among the found ones plus one ticket for a new one per
  day of daily streak (at most one new per day). Board and home cats are only found ones. `fixed` cats (Pan, Haku, Dugui,
  Skibidi) can't be renamed. It lives in the `album` setting, apart from the progress.
- Random mode is `/level/$id?random=true`: the next level is another draw among the 100.
- Admin mode (`admin` setting, 7 taps on the version in
  `/settings`, or the console) only changes
  what the home and the album show (and links `/stats` in settings); hidden ones get a violet ring. It unlocks nothing.
- Sound effects live in `public/sounds/` and play through `helpers/sound.js` (list each in
  `SOUNDS`); the `sound` setting turns them off. `plop` plays when a board appears, `angry` when a
  wrong cat is placed, `spell` when a board is solved, `shine` when auto-mark fills
  cells, `whoosh` when a color is picked above the board, `bell` when the win overlay opens, one of three clicks when a
  cell is pressed. Each cat meows with its own
  `voice` (sample and pitch, set in `constants/cats.js`) when it lands on a board and when tapped there, in the
  header or in the album; `meow-08` is the bad-tempered one.
- `/tutorial` walks through a board of its own (`helpers/tutorial.js`): the steps are computed from
  it and `hooks/use-tutorial.js` allows only what the current one asks. It saves nothing.
- Every cat on screen moves on its own (`hooks/use-idle-gesture.js`, `components/live-cat.jsx`).
  Use `components/play-cat.jsx` for a new one, so it also takes the album's taps and caresses
  (`hooks/use-cat-play.js`). Board cats only move and take caresses (taps are the game's), the
  header one keeps its tap to change cat, and the tutorial card one only moves (it is a link).
  A touch that sets off sideways on a cat doesn't scroll (`holdScroll`).
- The cats' gestures, pranks and love are secrets, gifts for the curious: never explain them in the
  app, the tutorial, the book or the store copy.
- Love (`helpers/love.js`, `love` setting): the caress that lets out hearts (one of every 2 to 4, or any
  that lasts 3 to 5 seconds) charges the cat (hop and
  `love.mp3`). On boards of 10×10 and up, a charged cat that lands right brings another correct cat
  with its X's, then the love is spent. A cat that loses its temper
  loses it too, a sleepy one woken from 10pm to 6am
  loses it, and a fed foodie is charged,
  as is Haku when Pan and it show up both in love. Pan
  loses it showing up serious next to Haku. The brought one brings none, except
  between Pan and Haku (one brings the other, which brings one more); it costs no stars.
- Cats have a `personality` (`constants/cats.js`, defined in `constants/personalities.js`): its
  label and the gestures `CatIcon` makes in the album.
- Each difficulty has a color (`tone` in `helpers/levels.js`, `--tier-*` in the theme).
- `helpers/stars.js`: 3 stars, minus one for hint or solution seen and one for going over `parTime`.
- `helpers/backup.js`: progress export and import (import merges, never removes). Keep its `KEY` in
  step with the progress key.
- `public/icons/`: PNG icons of `favicon.svg` (a half-solved 4x4 with Pan and Haku; full-bleed square background, the
  maskable one with the cats smaller).
- Updates (ported from `../pinia`): the build writes `version.json`; `use-app-update` compares its
  commit and `app-update-bubble` offers to reload. `/settings` has a reload button.
- Offline: `vite-plugin-pwa` precaches the app, its fonts and images; only the book's PDF needs a
  connection.
