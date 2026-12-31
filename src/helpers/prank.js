import { releaseHearts } from '@/helpers/hearts';

// What quick taps on a cat of the album set off: after 7, a playful one jumps, flips, stays belly up for a
// while and jumps back; after 3, a grumpy cat loses its temper and trembles with its fur on end;
// after 4, a flirty one lets out hearts; a single one sends a shy one into hiding; after 5, a foodie gets a snack.
// A cat with `temper` flips a coin on each run of taps: lose its temper or do its own thing.
const PAUSE_MS = 1500;

const at = (offset, y, turn, easing = 'ease-in-out') => ({
    offset,
    easing,
    transform: `translateY(${y}%) rotate(${turn}deg)`,
});

const FLIP = [
    at(0, 0, 0, 'ease-out'),
    at(0.14, -60, 90, 'ease-in'),
    at(0.28, 0, 180),
    at(0.72, 0, 180, 'ease-out'),
    at(0.86, -60, 270, 'ease-in'),
    at(1, 0, 360),
];
const TREMBLE = [
    { transform: 'translateX(-4%) rotate(-3deg) scale(1.12)' },
    { transform: 'translateX(4%) rotate(3deg) scale(1.12)' },
];

// Sinks behind an unseen ledge at its own feet: what goes below it is clipped away.
const sunk = (offset, depth) => ({
    offset,
    easing: 'ease-in-out',
    transform: `translateY(${depth}%)`,
    clipPath: `inset(-50% -20% ${depth}% -20%)`,
});

// Ducks out of sight, peeks with its eyes for a while and comes back up.
const HIDE = [
    sunk(0, 0),
    sunk(0.12, 100),
    sunk(0.4, 100),
    sunk(0.55, 40),
    sunk(0.82, 40),
    sunk(1, 0),
];

const PRANKS = {
    // The album draws the meal.
    feast: { taps: 5, duration: 3600, run: () => {} },
    hide: { taps: 1, duration: 3200, run: ($art, duration) => $art.animate(HIDE, { duration }) },
    hearts: { taps: 4, duration: 3000, run: releaseHearts },
    flip: { taps: 7, duration: 2200, run: ($art, duration) => $art.animate(FLIP, { duration }) },
    angry: {
        taps: 3,
        duration: 1200,
        run: ($art, duration) =>
            $art.animate(TREMBLE, { duration: 80, iterations: duration / 80 }),
    },
};

const prankOf = cat =>
    (cat.personality === 'playful' && 'flip') || (cat.personality === 'grumpy' && 'angry') ||
    (cat.personality === 'flirty' && 'hearts') ||
    (cat.personality === 'shy' && 'hide') ||
    (cat.personality === 'foodie' && 'feast') ||
    null;

let tapped = null;
let drawn = null;
let taps = 0;
let last = 0;
let busyUntil = 0;

// Counts a tap and, when it completes a prank, plays it and says which one and for how long.
export const tapForPrank = (cat, $art) => {
    const now = Date.now();
    if (!$art || now < busyUntil) return null;

    taps = tapped === cat.id && now - last < PAUSE_MS ? taps + 1 : 1;
    if (taps === 1) drawn = cat.temper && Math.random() < 0.5 ? 'angry' : prankOf(cat);
    const name = drawn;
    tapped = cat.id;
    last = now;

    const prank = PRANKS[name];
    if (!prank || taps < prank.taps) return null;

    taps = 0;
    busyUntil = now + prank.duration;
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        prank.run($art, prank.duration);
    }
    return { name, duration: prank.duration };
};
