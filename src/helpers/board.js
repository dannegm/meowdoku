export const EMPTY = '.';
export const MARK = 'x';
export const CAT = 'c';

export const emptyBoard = size => EMPTY.repeat(size * size);

export const setCells = (board, indexes, value) => {
    const cells = [...board];
    indexes.forEach(index => (cells[index] = value));
    return cells.join('');
};

export const catsOf = board => [...board].flatMap((value, index) => (value === CAT ? index : []));

// Cats that break a rule against another cat.
export const conflictsOf = (puzzle, board) => {
    const cats = catsOf(board);
    return new Set(cats.filter(cat => cats.some(other => puzzle.seen[cat].includes(other))));
};

// Regions whose cat is in the right place and breaks no rule, in the order they were found.
export const foundRegions = (puzzle, { regions, solution }, board, previous) => {
    const conflicts = conflictsOf(puzzle, board);
    const current = catsOf(board)
        .filter(cat => solution.has(cat) && !conflicts.has(cat))
        .map(cat => regions[cat]);

    return [
        ...previous.filter(region => current.includes(region)),
        ...current.filter(region => !previous.includes(region)),
    ];
};

export const isSolved = (puzzle, board) =>
    catsOf(board).length === puzzle.size && conflictsOf(puzzle, board).size === 0;
