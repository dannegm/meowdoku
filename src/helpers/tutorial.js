import { CAT, MARK, emptyBoard, setCells } from '@/helpers/board';
import { buildLevel, parseLevel, puzzleOf } from '@/helpers/levels';

// A 5x5 of its own, none of the levels, the daily ones or the book's. Every cat follows from a
// color or a row with a single free cell, starting with a color that is just one cell.
export const TUTORIAL_LEVEL = buildLevel({
    id: 'tutorial',
    ...parseLevel({ size: 5, regions: '0332203122332223334233444', solution: '02413' }),
});

const UNIT_NAMES = { row: 'esta fila', col: 'esta columna', region: 'este color' };

const placeMessage = (type, unit) => {
    if (type === 'region' && unit.cells.length === 1) {
        return 'Cada color lleva un gato. Este tiene una sola casilla: tócala dos veces.';
    }
    return `En ${UNIT_NAMES[type]} solo queda una casilla libre. Ahí va un gato: toca dos veces.`;
};

// Walks the solution the way a player would: place the cat that is certain, then cross out what it
// rules out.
const buildSteps = () => {
    const puzzle = puzzleOf(TUTORIAL_LEVEL);
    let board = emptyBoard(TUTORIAL_LEVEL.size);
    const steps = [];
    const free = cell => board[cell] !== CAT && board[cell] !== MARK;

    while (steps.filter(step => step.kind === 'place').length < TUTORIAL_LEVEL.size) {
        const [type, unit] = ['region', 'row', 'col']
            .flatMap(name => puzzle.units[name].map(item => [name, item]))
            .find(
                ([, item]) =>
                    !item.cells.some(cell => board[cell] === CAT) &&
                    item.cells.filter(free).length === 1,
            );
        const cat = unit.cells.find(free);

        steps.push({
            kind: 'place',
            targets: [cat],
            focus: unit.cells,
            message: placeMessage(type, unit),
        });
        board = setCells(board, [cat], CAT);

        const marks = puzzle.seen[cat].filter(free);
        if (!marks.length) continue;
        const first = !steps.some(step => step.kind === 'mark');
        steps.push({
            kind: 'mark',
            targets: marks,
            focus: [cat, ...marks],
            message: first
                ? 'Los gatos no comparten fila, columna ni color, y no se tocan ni en diagonal. Toca o arrastra para marcar con X las casillas que brillan.'
                : 'Marca con X todo lo que descarta este gato.',
        });
        board = setCells(board, marks, MARK);
    }

    return steps;
};

export const TUTORIAL_STEPS = buildSteps();
