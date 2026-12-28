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

export const isSolved = (puzzle, board) =>
    catsOf(board).length === puzzle.size && conflictsOf(puzzle, board).size === 0;
