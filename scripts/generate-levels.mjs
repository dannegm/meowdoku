// Builds src/constants/levels.json. Deterministic: the same seed yields the same levels.
import { writeFileSync } from 'node:fs';

import { createPuzzle, solve } from '../src/helpers/solver.js';

const PLAN = [
    [5, 8],
    [6, 10],
    [7, 10],
    [8, 10],
    [9, 10],
    [10, 10],
    [11, 10],
    [12, 9],
    [13, 8],
    [14, 8],
    [15, 7],
];
const HUES = 15;

let seed = 20261228;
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

// Flood fill from every cat. Very uneven growth rates leave some tiny regions,
// which gives the player (and the solver) a place to start.
const growRegions = (size, cats) => {
    const regions = Array(size * size).fill(-1);
    cats.forEach((cell, region) => (regions[cell] = region));
    const weights = cats.map(() => random() ** 3 + 0.01);
    let remaining = size * size - size;

    while (remaining > 0) {
        const frontier = [];
        regions.forEach((region, cell) => {
            if (region !== -1) return;
            neighbors(size, cell).forEach(next => {
                if (regions[next] !== -1) frontier.push([cell, regions[next]]);
            });
        });
        let roll = random() * frontier.reduce((sum, [, region]) => sum + weights[region], 0);
        const [cell, region] =
            frontier.find(([, region]) => (roll -= weights[region]) <= 0) ?? frontier.at(-1);
        regions[cell] = region;
        remaining--;
    }
    return regions;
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

const buildLevel = size => {
    while (true) {
        const cols = randomSolution(size);
        const catCells = new Set(cols.map((col, row) => row * size + col));
        let regions = growRegions(size, [...catCells]);
        let current = evaluate(size, regions);
        let stale = 0;

        while (!current.solved && stale < 250) {
            const next = mutate(size, regions, catCells, current.focus);
            if (!next) break;
            const result = evaluate(size, next);
            stale = result.pending < current.pending ? 0 : stale + 1;
            if (result.pending <= current.pending) {
                regions = next;
                current = result;
            }
        }

        if (current.solved) return { size, regions, cols, score: current.score };
    }
};

// Region ids double as color indexes: spread them so neighbors get distant hues.
const assignColors = (size, regions) => {
    const borders = Array.from({ length: size }, () => new Set());
    regions.forEach((region, cell) => {
        neighbors(size, cell).forEach(next => {
            if (regions[next] !== region) borders[region].add(regions[next]);
        });
    });

    const colors = Array(size).fill(null);
    const order = [...Array(size).keys()].sort((a, b) => borders[b].size - borders[a].size);
    order.forEach(region => {
        const free = shuffle([...Array(HUES).keys()]).filter(color => !colors.includes(color));
        const distance = color =>
            Math.min(
                HUES,
                ...[...borders[region]]
                    .filter(other => colors[other] !== null)
                    .map(other => {
                        const gap = Math.abs(colors[other] - color);
                        return Math.min(gap, HUES - gap);
                    }),
            );
        colors[region] = free.reduce((best, color) =>
            distance(color) > distance(best) ? color : best,
        );
    });
    return regions.map(region => colors[region]);
};

const encode = values => values.map(value => value.toString(16)).join('');

const levels = [];
PLAN.forEach(([size, count]) => {
    const batch = Array.from({ length: count }, () => buildLevel(size));
    batch.sort((a, b) => a.score - b.score);
    batch.forEach(level => {
        levels.push({
            id: levels.length + 1,
            size,
            regions: encode(assignColors(size, level.regions)),
            solution: encode(level.cols),
        });
    });
    console.log(`${size}x${size}: ${count} levels (${levels.length} total)`);
});

writeFileSync(
    new URL('../src/constants/levels.json', import.meta.url),
    `[\n${levels.map(level => `    ${JSON.stringify(level)}`).join(',\n')}\n]\n`,
);
