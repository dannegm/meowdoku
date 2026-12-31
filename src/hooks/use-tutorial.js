import { useRef, useState } from 'react';

import { CAT, EMPTY, MARK, emptyBoard, setCells } from '@/helpers/board';
import { puzzleOf } from '@/helpers/levels';
import { playSound } from '@/helpers/sound';
import { TUTORIAL_LEVEL, TUTORIAL_STEPS } from '@/helpers/tutorial';

const isDone = ({ kind, targets }, board) =>
    targets.every(cell => board[cell] === (kind === 'place' ? CAT : MARK));

const stepOf = board => TUTORIAL_STEPS.find(step => !isDone(step, board));

// The board as it is when the step at `index` begins.
const boardAt = index =>
    TUTORIAL_STEPS.slice(0, index).reduce(
        (board, { kind, targets }) => setCells(board, targets, kind === 'place' ? CAT : MARK),
        emptyBoard(TUTORIAL_LEVEL.size),
    );

// The same board a level uses, but only what the current step asks for can be done. Nothing is
// saved.
export const useTutorial = () => {
    const [puzzle] = useState(() => puzzleOf(TUTORIAL_LEVEL));
    const [board, setBoard] = useState(() => emptyBoard(TUTORIAL_LEVEL.size));
    const [started, setStarted] = useState(false);
    const $board = useRef(board);

    const step = stepOf(board);
    const solved = !step;

    const commit = next => {
        $board.current = next;
        setBoard(next);
        if (!stepOf(next)) playSound('spell');
    };

    // Undoes the step before the current one; from the first it goes back to the introduction.
    const back = () => {
        const current = stepOf($board.current);
        const index = current ? TUTORIAL_STEPS.indexOf(current) : TUTORIAL_STEPS.length;
        if (!index) return setStarted(false);
        const previous = boardAt(index - 1);
        $board.current = previous;
        setBoard(previous);
    };

    // The targets of the current step among the given cells.
    const allowed = cells => cells.filter(cell => stepOf($board.current)?.targets.includes(cell));

    const paint = (cells, value) => {
        const targets = allowed(cells);
        if (value !== MARK || stepOf($board.current)?.kind !== 'mark' || !targets.length) return;
        commit(setCells($board.current, targets, MARK));
    };

    const toggleMark = cell => {
        if (!allowed([cell]).length) return;
        // While placing, the first tap of the double tap shows its X, as in the game.
        const erase = stepOf($board.current).kind === 'place' && $board.current[cell] === MARK;
        commit(setCells($board.current, [cell], erase ? EMPTY : MARK));
    };

    const toggleCat = cell => {
        if (!allowed([cell]).length || stepOf($board.current).kind !== 'place') return;
        commit(setCells($board.current, [cell], CAT));
    };

    const pending = step?.targets.filter(cell => step.kind === 'place' || board[cell] !== MARK);

    return {
        puzzle,
        board,
        $board,
        step,
        number: step ? TUTORIAL_STEPS.indexOf(step) + 1 : TUTORIAL_STEPS.length,
        total: TUTORIAL_STEPS.length,
        started,
        start: () => setStarted(true),
        back,
        solved,
        revealed: false,
        locked: !started || solved,
        hint:
            started && step
                ? { targets: pending, focus: step.focus, soft: true, cross: step.kind === 'mark' }
                : null,
        snapshot: () => {},
        paint,
        toggleMark,
        toggleCat,
    };
};
