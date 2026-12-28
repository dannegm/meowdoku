// Deduction engine shared by the level generator and the in-game hints.
// Rules: one cat per row, column and region; cats never touch, not even diagonally.
// Every deduction is sound, so a board it solves completely has exactly one solution.

const UNIT_TYPES = ['row', 'col', 'region'];
const SET_PAIRS = [
    ['region', 'row'],
    ['region', 'col'],
    ['row', 'region'],
    ['col', 'region'],
];
const MAX_SET_SIZE = 4;

const unitIndexOf = (puzzle, type, cell) => {
    if (type === 'row') return Math.floor(cell / puzzle.size);
    if (type === 'col') return cell % puzzle.size;
    return puzzle.regions[cell];
};

export const touches = (size, a, b) =>
    Math.abs(Math.floor(a / size) - Math.floor(b / size)) <= 1 &&
    Math.abs((a % size) - (b % size)) <= 1;

export const createPuzzle = (size, regions) => {
    const total = size * size;
    const units = { row: [], col: [], region: [] };
    UNIT_TYPES.forEach(type => {
        for (let index = 0; index < size; index++) units[type].push({ type, index, cells: [] });
    });

    // Level region ids are color indexes (0-14), so they are renumbered to 0..size-1 here.
    const colors = [...new Set(regions)];
    units.region.forEach(unit => (unit.color = colors[unit.index]));

    const puzzle = { size, regions: regions.map(color => colors.indexOf(color)), units };
    for (let cell = 0; cell < total; cell++) {
        UNIT_TYPES.forEach(type => units[type][unitIndexOf(puzzle, type, cell)].cells.push(cell));
    }

    puzzle.allUnits = UNIT_TYPES.flatMap(type => units[type]);
    puzzle.seen = Array.from({ length: total }, (_, a) => {
        const list = [];
        for (let b = 0; b < total; b++) {
            if (a === b) continue;
            const shares = UNIT_TYPES.some(
                type => unitIndexOf(puzzle, type, a) === unitIndexOf(puzzle, type, b),
            );
            if (shares || touches(size, a, b)) list.push(b);
        }
        return list;
    });
    puzzle.sees = puzzle.seen.map(list => {
        const flags = new Uint8Array(total);
        list.forEach(cell => (flags[cell] = 1));
        return flags;
    });

    return puzzle;
};

export const createState = puzzle => ({
    candidates: new Uint8Array(puzzle.size * puzzle.size).fill(1),
    cats: new Set(),
});

const hasCat = (state, unit) => unit.cells.some(cell => state.cats.has(cell));
const candidatesOf = (state, unit) => unit.cells.filter(cell => state.candidates[cell]);
const openUnits = (puzzle, state) => puzzle.allUnits.filter(unit => !hasCat(state, unit));

const findShadow = (puzzle, state) => {
    for (const cat of state.cats) {
        const targets = puzzle.seen[cat].filter(cell => state.candidates[cell]);
        if (targets.length) return { kind: 'shadow', cat, units: [], targets };
    }
    return null;
};

const findSingle = (puzzle, state) => {
    for (const unit of openUnits(puzzle, state)) {
        const cells = candidatesOf(state, unit);
        if (cells.length === 1) return { kind: 'single', units: [unit], cell: cells[0] };
    }
    return null;
};

const findConfinement = (puzzle, state) => {
    for (const unit of openUnits(puzzle, state)) {
        const cells = candidatesOf(state, unit);
        if (!cells.length) continue;

        for (const type of UNIT_TYPES) {
            if (type === unit.type) continue;
            const index = unitIndexOf(puzzle, type, cells[0]);
            if (cells.some(cell => unitIndexOf(puzzle, type, cell) !== index)) continue;

            const other = puzzle.units[type][index];
            const targets = candidatesOf(state, other).filter(cell => !cells.includes(cell));
            if (targets.length) return { kind: 'confine', units: [unit, other], targets };
        }
    }
    return null;
};

const findBlocking = (puzzle, state) => {
    for (const unit of openUnits(puzzle, state)) {
        const cells = candidatesOf(state, unit);
        if (!cells.length) continue;

        const targets = puzzle.seen[cells[0]].filter(
            target =>
                state.candidates[target] &&
                !cells.includes(target) &&
                cells.every(cell => puzzle.sees[target][cell]),
        );
        if (targets.length) return { kind: 'block', units: [unit], targets };
    }
    return null;
};

const bitCount = mask => {
    let count = 0;
    for (let rest = mask; rest; rest &= rest - 1) count++;
    return count;
};

const findSetOfSize = (puzzle, state, size, [from, to]) => {
    const items = [];
    for (const unit of puzzle.units[from]) {
        if (hasCat(state, unit)) continue;
        let mask = 0;
        for (const cell of unit.cells) {
            if (state.candidates[cell]) mask |= 1 << unitIndexOf(puzzle, to, cell);
        }
        if (mask && bitCount(mask) <= size) items.push({ unit, mask });
    }

    const chosen = [];
    const search = (start, mask) => {
        if (chosen.length === size) {
            const covering = puzzle.units[to].filter(unit => mask & (1 << unit.index));
            const sources = chosen.map(item => item.unit);
            const indexes = new Set(sources.map(unit => unit.index));
            const targets = covering.flatMap(unit =>
                candidatesOf(state, unit).filter(
                    cell => !indexes.has(unitIndexOf(puzzle, from, cell)),
                ),
            );
            if (!targets.length) return null;
            return { kind: 'set', size, units: sources, covering, targets };
        }
        for (let i = start; i < items.length; i++) {
            const next = mask | items[i].mask;
            if (bitCount(next) > size) continue;
            chosen.push(items[i]);
            const found = search(i + 1, next);
            chosen.pop();
            if (found) return found;
        }
        return null;
    };

    return search(0, 0);
};

const findSet = (puzzle, state) => {
    for (let size = 2; size <= MAX_SET_SIZE; size++) {
        for (const pair of SET_PAIRS) {
            const step = findSetOfSize(puzzle, state, size, pair);
            if (step) return step;
        }
    }
    return null;
};

// Ordered from easiest to hardest, so hints always offer the simplest move.
export const findStep = (puzzle, state) =>
    findShadow(puzzle, state) ??
    findSingle(puzzle, state) ??
    findConfinement(puzzle, state) ??
    findBlocking(puzzle, state) ??
    findSet(puzzle, state);

export const applyStep = (state, step) => {
    if (step.kind === 'single') {
        state.cats.add(step.cell);
        return;
    }
    step.targets.forEach(cell => (state.candidates[cell] = 0));
};

const STEP_WEIGHTS = { shadow: 0, single: 1, confine: 2, block: 3 };

export const solve = puzzle => {
    const state = createState(puzzle);
    const used = {};
    let score = 0;

    while (true) {
        const step = findStep(puzzle, state);
        if (!step) break;
        applyStep(state, step);
        used[step.kind] = (used[step.kind] ?? 0) + 1;
        score += STEP_WEIGHTS[step.kind] ?? 2 + step.size * 2;
    }

    const open = state.candidates.reduce((sum, value) => sum + value, 0) - state.cats.size;
    return {
        solved: state.cats.size === puzzle.size,
        pending: puzzle.size - state.cats.size + open,
        state,
        score,
        used,
    };
};
