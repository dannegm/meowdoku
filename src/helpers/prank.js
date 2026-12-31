import { releaseHearts } from '@/helpers/hearts';

// What quick taps on a cat of the album set off: after 7, Haku jumps, flips, stays belly up for a
// while and jumps back; after 3, a grumpy cat loses its temper and trembles with its fur on end;
// after 4, a flirty one lets out hearts.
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

const PRANKS = {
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
    (cat.id === 'blanco' && 'flip') || (cat.personality === 'grumpy' && 'angry') ||
    (cat.personality === 'flirty' && 'hearts') ||
    null;

let tapped = null;
let taps = 0;
let last = 0;
let busyUntil = 0;

// Counts a tap and, when it completes a prank, plays it and says which one and for how long.
export const tapForPrank = (cat, $art) => {
    const name = prankOf(cat);
    const now = Date.now();
    if (!name || !$art || now < busyUntil) return null;

    taps = tapped === cat.id && now - last < PAUSE_MS ? taps + 1 : 1;
    tapped = cat.id;
    last = now;

    const prank = PRANKS[name];
    if (taps < prank.taps) return null;

    taps = 0;
    busyUntil = now + prank.duration;
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        prank.run($art, prank.duration);
    }
    return { name, duration: prank.duration };
};
