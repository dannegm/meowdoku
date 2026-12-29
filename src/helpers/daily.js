import { RAW_LEVELS, buildLevel } from '@/helpers/levels';

// The daily level is a mid-sized level, rotated or mirrored: the rules are symmetric, so it keeps
// its single solution while looking new. Everyone gets the same one for the same date.
const POOL = RAW_LEVELS.filter(level => level.size >= 7 && level.size <= 11);

// The seven ways to turn a square other than leaving it as it is; `e` is the last index.
const TRANSFORMS = [
    (r, c, e) => [r, e - c],
    (r, c, e) => [e - r, c],
    (r, c, e) => [e - r, e - c],
    (r, c) => [c, r],
    (r, c, e) => [c, e - r],
    (r, c, e) => [e - c, r],
    (r, c, e) => [e - c, e - r],
];

const DAY_MS = 86_400_000;

const pad = value => String(value).padStart(2, '0');

// Local calendar date, as YYYY-MM-DD.
export const dateKey = (date = new Date()) =>
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

const dayNumber = key => Math.round(Date.parse(`${key}T00:00:00Z`) / DAY_MS);

export const dailyLevel = key => {
    const day = dayNumber(key);
    const source = POOL[(day * 17) % POOL.length];
    const transform = TRANSFORMS[(day + Math.floor(day / POOL.length)) % TRANSFORMS.length];
    const { size } = source;

    const move = cell => {
        const [row, col] = transform(Math.floor(cell / size), cell % size, size - 1);
        return row * size + col;
    };

    const regions = [];
    source.regions.forEach((region, cell) => (regions[move(cell)] = region));

    return {
        ...buildLevel({
            id: `daily-${key}`,
            size,
            regions,
            solution: source.solution.map(move),
        }),
        date: key,
        number: day,
    };
};

// Consecutive days solved, counting back from today (or yesterday, while today is still open).
export const streakOf = (done = {}, today = dateKey()) => {
    let day = dayNumber(today);
    const solved = new Set(Object.keys(done).map(dayNumber));
    if (!solved.has(day)) day -= 1;

    let streak = 0;
    while (solved.has(day - streak)) streak += 1;
    return streak;
};
