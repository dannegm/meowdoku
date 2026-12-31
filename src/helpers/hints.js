import { CAT, MARK, catsOf, conflictsOf } from '@/helpers/board';
import { regionName } from '@/helpers/palette';
import { createState, findStep } from '@/helpers/solver';

const TYPE_NAMES = {
    row: { one: 'la fila', many: 'las filas' },
    col: { one: 'la columna', many: 'las columnas' },
    region: { one: 'la región', many: 'las regiones' },
};

const nameOf = unit => (unit.type === 'region' ? regionName(unit.color) : `${unit.index + 1}`);

const listOf = items =>
    items.length === 1 ? items[0] : `${items.slice(0, -1).join(', ')} y ${items.at(-1)}`;

const describe = units => {
    const { one, many } = TYPE_NAMES[units[0].type];
    return `${units.length === 1 ? one : many} ${listOf(units.map(nameOf))}`;
};

const unitCells = units => units.flatMap(unit => unit.cells);

const hintFromStep = (puzzle, step) => {
    if (step.kind === 'shadow') {
        return {
            message:
                'Alrededor de uno de tus gatos todavía hay casillas libres. Marca su fila, su columna, su región y las casillas que lo tocan.',
            focus: [step.cat],
            targets: step.targets,
        };
    }
    // The target cell is the cat itself, so only the unit is pointed out.
    if (step.kind === 'single') {
        return {
            message: `En ${describe(step.units)} solo queda una casilla posible. ¡Encuéntrala!`,
            focus: unitCells(step.units),
            targets: [],
        };
    }
    if (step.kind === 'confine') {
        const [source, other] = step.units;
        return {
            message: `Todas las opciones de ${describe([source])} caen en ${describe([other])}. El resto de ${describe([other])} se puede marcar.`,
            focus: source.cells,
            targets: step.targets,
        };
    }
    if (step.kind === 'block') {
        return {
            message: `Un gato en las casillas resaltadas dejaría sin lugar a ${describe(step.units)}. Márcalas.`,
            focus: unitCells(step.units),
            targets: step.targets,
        };
    }
    return {
        message: `Los gatos de ${describe(step.units)} solo caben en ${describe(step.covering)}. Marca las casillas resaltadas.`,
        focus: unitCells(step.units),
        targets: step.targets,
    };
};

// Never returns the position of a cat that is not already on the board.
export const getHint = (puzzle, solution, board) => {
    const conflicts = conflictsOf(puzzle, board);
    if (conflicts.size) {
        return { message: 'Hay gatos que rompen las reglas.', focus: [...conflicts], targets: [] };
    }

    const wrongCats = catsOf(board).filter(cat => !solution.has(cat));
    if (wrongCats.length) {
        return { message: 'Este gato no va ahí. Quítalo.', focus: [wrongCats[0]], targets: [] };
    }

    if ([...solution].some(cell => board[cell] === MARK)) {
        return {
            message: 'Tienes al menos una X donde sí va un gato. Revisa tus marcas.',
            focus: [],
            targets: [],
        };
    }

    const state = createState(puzzle);
    [...board].forEach((value, cell) => {
        if (value === CAT) state.cats.add(cell);
        if (value === MARK) state.candidates[cell] = 0;
    });

    const step = findStep(puzzle, state);
    if (!step)
        return { message: 'Ya no hay más pistas para este tablero.', focus: [], targets: [] };
    // Every target of a step is a cell to cross out.
    return { ...hintFromStep(puzzle, step), cross: true };
};
