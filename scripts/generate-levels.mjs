// Builds src/constants/levels.json, or with --daily src/constants/daily-levels.json.
// Deterministic: the same seed yields the same levels.
import { readFileSync, writeFileSync } from 'node:fs';

import { createPuzzle, solve } from '../src/helpers/solver.js';

// Per size: how many numbered levels, free (single cell) regions allowed, smallest and largest region, and
// the least number of non-trivial deductions a level must ask for.
const PLAN = [
    { size: 5, count: 9, singles: 2, min: 1, max: 10, hard: 0 },
    { size: 6, count: 9, singles: 1, min: 1, max: 12, hard: 2 },
    { size: 7, count: 9, singles: 1, min: 1, max: 14, hard: 3 },
    { size: 8, count: 9, singles: 1, min: 1, max: 17, hard: 4 },
    { size: 9, count: 9, singles: 0, min: 2, max: 19, hard: 5 },
    { size: 10, count: 9, singles: 0, min: 2, max: 21, hard: 6 },
    { size: 11, count: 9, singles: 0, min: 2, max: 24, hard: 7 },
    { size: 12, count: 9, singles: 0, min: 2, max: 27, hard: 8 },
    { size: 13, count: 9, singles: 0, min: 2, max: 30, hard: 9 },
    { size: 14, count: 9, singles: 0, min: 2, max: 34, hard: 10 },
    { size: 15, count: 9, singles: 0, min: 2, max: 38, hard: 11 },
];
// Daily levels per size, a leap year in total. They follow the same rules as the numbered ones.
const DAILY_COUNTS = {
    5: 20,
    6: 30,
    7: 40,
    8: 44,
    9: 44,
    10: 44,
    11: 40,
    12: 34,
    13: 28,
    14: 24,
    15: 18,
};
const DAILY = process.argv.includes('--daily');
// The last level is the hardest of this many boards of the largest size.
const BOSS_CANDIDATES = 60;
// Extra candidates per size, so the easiest ones can be dropped.
const SURPLUS = 1.6;

let seed = DAILY ? 20270101 : 20270301;
const random = () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const pick = list => list[Math.floor(random() * list.length)];

const shuffle = list => {
    for (let i = list.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));
        [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
};

const neighbors = (size, cell) => {
    const row = Math.floor(cell / size);
    const col = cell % size;
    return [
        row > 0 && cell - size,
        row < size - 1 && cell + size,
        col > 0 && cell - 1,
        col < size - 1 && cell + 1,
    ].filter(value => value !== false);
};

// Column of the cat in each row; consecutive rows must be at least 2 columns apart.
const randomSolution = size => {
    const cols = [];
    const place = row => {
        if (row === size) return true;
        for (const col of shuffle([...Array(size).keys()])) {
            if (cols.includes(col) || (row > 0 && Math.abs(cols[row - 1] - col) < 2)) continue;
            cols.push(col);
            if (place(row + 1)) return true;
            cols.pop();
        }
        return false;
    };
    place(0);
    return cols;
};

// Flood fill from every cat, favoring the smaller regions so sizes stay close.
const growRegions = (size, cats) => {
    const regions = Array(size * size).fill(-1);
    cats.forEach((cell, region) => (regions[cell] = region));
    const speed = cats.map(() => 0.5 + random());
    const areas = cats.map(() => 1);
    let remaining = size * size - size;

    while (remaining > 0) {
        const frontier = [];
        regions.forEach((region, cell) => {
            if (region !== -1) return;
            neighbors(size, cell).forEach(next => {
                if (regions[next] !== -1) frontier.push([cell, regions[next]]);
            });
        });
        const weight = ([, region]) => speed[region] / areas[region];
        let roll = random() * frontier.reduce((sum, item) => sum + weight(item), 0);
        const [cell, region] =
            frontier.find(item => (roll -= weight(item)) <= 0) ?? frontier.at(-1);
        regions[cell] = region;
        areas[region]++;
        remaining--;
    }
    return regions;
};

// How far a board is from the shape rules; 0 means it follows them.
const shapeError = (rules, regions) => {
    const areas = Array(rules.size).fill(0);
    regions.forEach(region => areas[region]++);
    const singles = areas.filter(area => area === 1).length;
    return areas.reduce(
        (sum, area) => sum + Math.max(0, rules.min - area) + Math.max(0, area - rules.max),
        Math.max(0, singles - rules.singles),
    );
};

const isConnectedWithout = (size, regions, removed) => {
    const region = regions[removed];
    const cells = regions.map((_, i) => i).filter(i => i !== removed && regions[i] === region);
    if (!cells.length) return false;

    const visited = new Set([cells[0]]);
    const queue = [cells[0]];
    while (queue.length) {
        neighbors(size, queue.pop()).forEach(next => {
            if (next === removed || visited.has(next) || regions[next] !== region) return;
            visited.add(next);
            queue.push(next);
        });
    }
    return visited.size === cells.length;
};

// Moves one border cell into a neighboring region, keeping every region connected.
const mutate = (size, regions, catCells, focus) => {
    const pool = focus.length && random() < 0.8 ? focus : null;
    for (let attempt = 0; attempt < 60; attempt++) {
        const cell = pool ? pick(pool) : Math.floor(random() * size * size);
        const moved = random() < 0.5 ? cell : pick(neighbors(size, cell));
        if (catCells.has(moved)) continue;
        const options = neighbors(size, moved)
            .map(next => regions[next])
            .filter(region => region !== regions[moved]);
        if (!options.length || !isConnectedWithout(size, regions, moved)) continue;

        const copy = regions.slice();
        copy[moved] = pick(options);
        return copy;
    }
    return null;
};

const evaluate = (size, regions) => {
    const result = solve(createPuzzle(size, regions));
    const focus = [];
    result.state.candidates.forEach((value, cell) => {
        if (value && !result.state.cats.has(cell)) focus.push(cell);
    });
    return { ...result, focus };
};

const hardSteps = used => (used.confine ?? 0) + (used.block ?? 0) + (used.set ?? 0);

const buildLevel = rules => {
    const { size } = rules;
    while (true) {
        const cols = randomSolution(size);
        const catCells = new Set(cols.map((col, row) => row * size + col));
        let regions = growRegions(size, [...catCells]);
        let error = shapeError(rules, regions);
        let current = evaluate(size, regions);
        let stale = 0;

        while ((!current.solved || error) && stale < 600) {
            const next = mutate(size, regions, catCells, current.focus);
            if (!next) break;
            const nextError = shapeError(rules, next);
            // Never make the shapes worse.
            if (nextError > error) {
                stale++;
                continue;
            }
            const result = evaluate(size, next);
            const better = nextError < error || result.pending < current.pending;
            stale = better ? 0 : stale + 1;
            if (nextError < error || result.pending <= current.pending) {
                regions = next;
                error = nextError;
                current = result;
            }
        }

        if (current.solved && !error && hardSteps(current.used) >= rules.hard) {
            return { size, regions, cols, score: current.score };
        }
    }
};

const encode = values => values.map(value => value.toString(16)).join('');

const fileOf = name => new URL(`../src/constants/${name}`, import.meta.url);

const save = (name, entries) =>
    writeFileSync(
        fileOf(name),
        `[\n${entries.map(entry => `    ${JSON.stringify(entry)}`).join(',\n')}\n]\n`,
    );

// The same for a board and for any rotation or mirror of it.
const shapeKey = (size, regions) => {
    const end = size - 1;
    const turns = [
        (r, c) => [r, c],
        (r, c) => [r, end - c],
        (r, c) => [end - r, c],
        (r, c) => [end - r, end - c],
        (r, c) => [c, r],
        (r, c) => [c, end - r],
        (r, c) => [end - c, r],
        (r, c) => [end - c, end - r],
    ];
    const keys = turns.map(turn => {
        const moved = [];
        regions.forEach((region, cell) => {
            const [row, col] = turn(Math.floor(cell / size), cell % size);
            moved[row * size + col] = region;
        });
        // Region numbers don't matter, only which cells go together.
        const labels = new Map();
        return moved
            .map(region => labels.get(region) ?? labels.set(region, labels.size).get(region))
            .join();
    });
    return keys.sort()[0];
};

const readEntries = name => JSON.parse(readFileSync(fileOf(name), 'utf8'));

const decode = text => [...text].map(char => parseInt(char, 16));

const keyOf = ({ size, regions }) => shapeKey(size, decode(regions));

// A stored entry back into what `buildLevel` returns, to compare difficulties.
const restore = ({ size, regions, solution }) => ({
    size,
    regions: decode(regions),
    cols: decode(solution),
    score: solve(createPuzzle(size, decode(regions))).score,
});

const buildNew = (rules, amount, used) => {
    const levels = [];
    while (levels.length < amount) {
        const level = buildLevel(rules);
        const key = shapeKey(rules.size, level.regions);
        if (used.has(key)) continue;
        used.add(key);
        levels.push(level);
    }
    return levels.sort((a, b) => a.score - b.score);
};

// Keeps the levels already there, so progress can follow them, and only builds the missing ones.
const buildNumbered = () => {
    const existing = readEntries('levels.json');
    // The printed book keeps its own puzzles (book/puzzles.json): the app never repeats them.
    const printed = JSON.parse(readFileSync(new URL('../book/puzzles.json', import.meta.url), 'utf8'));
    const used = new Set([...existing, ...readEntries('daily-levels.json'), ...printed].map(keyOf));
    const levels = [];
    const add = ({ size, regions, cols }, extra) =>
        levels.push({
            id: levels.length + 1,
            size,
            regions: encode(regions),
            solution: encode(cols),
            ...extra,
        });

    PLAN.forEach(rules => {
        const { size, count } = rules;
        const kept = existing
            .filter(entry => entry.size === size && !entry.boss)
            .map(restore)
            .sort((a, b) => a.score - b.score)
            .slice(-count);
        const missing = count - kept.length;
        const fresh = missing
            ? buildNew(rules, Math.ceil(missing * SURPLUS), used).slice(-missing)
            : [];
        [...kept, ...fresh].sort((a, b) => a.score - b.score).forEach(level => add(level));
        console.log(`${size}x${size}: ${count} levels (${levels.length} total)`);
    });

    const stored = existing.find(entry => entry.boss);
    const boss = stored ? restore(stored) : buildNew(PLAN.at(-1), BOSS_CANDIDATES, used).at(-1);
    add(boss, { boss: true });
    console.log(`Final level: score ${boss.score}`);

    save('levels.json', levels);
};

const buildDaily = () => {
    const numbered = JSON.parse(readFileSync(fileOf('levels.json'), 'utf8'));
    const used = new Set(
        numbered.map(({ size, regions }) =>
            shapeKey(
                size,
                [...regions].map(char => parseInt(char, 16)),
            ),
        ),
    );
    const levels = [];

    PLAN.forEach(rules => {
        const { size } = rules;
        let missing = DAILY_COUNTS[size];
        while (missing) {
            const level = buildLevel(rules);
            const key = shapeKey(size, level.regions);
            if (used.has(key)) continue;
            used.add(key);
            levels.push({ size, regions: encode(level.regions), solution: encode(level.cols) });
            missing--;
        }
        console.log(`${size}x${size}: ${DAILY_COUNTS[size]} daily levels (${levels.length} total)`);
    });

    // Mixes the difficulties along the calendar.
    save('daily-levels.json', shuffle(levels));
};

if (DAILY) buildDaily();
else buildNumbered();
