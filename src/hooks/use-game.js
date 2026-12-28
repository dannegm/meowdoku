import { useEffect, useRef, useState } from 'react';

import { CAT, EMPTY, MARK, emptyBoard, foundRegions, isSolved, setCells } from '@/helpers/board';
import { getHint } from '@/helpers/hints';
import { puzzleOf } from '@/helpers/levels';
import { settings } from '@/services/settings';

const HISTORY_LIMIT = 200;

export const useGame = level => {
    const [puzzle] = useState(() => puzzleOf(level));
    const [board, setBoard] = useState(() => {
        const saved = settings.get(`progressV2.boards.${level.id}`);
        const usable = saved?.length === level.size ** 2 && !isSolved(puzzle, saved);
        return usable ? saved : emptyBoard(level.size);
    });
    const [found, setFound] = useState(() => {
        const saved = settings.get(`progressV2.found.${level.id}`, []);
        return foundRegions(puzzle, level, board, saved);
    });
    const [hint, setHint] = useState(null);
    const [revealed, setRevealed] = useState(false);
    const [canUndo, setCanUndo] = useState(false);

    // Gestures fire faster than renders, so the refs are the source of truth.
    const $board = useRef(board);
    const $history = useRef([]);
    const $found = useRef(found);

    const solved = isSolved(puzzle, board);
    const locked = solved || revealed;

    const [summary, setSummary] = useState(null);
    const $elapsed = useRef(settings.get(`progressV2.elapsed.${level.id}`, 0));

    const keepTime = seconds => {
        $elapsed.current = seconds;
        settings.set(`progressV2.elapsed.${level.id}`, seconds);
    };

    // Seconds spent playing: stops once the level is over or the app is in the background.
    useEffect(() => {
        if (locked) return;
        const timer = setInterval(() => {
            if (document.visibilityState === 'visible') keepTime($elapsed.current + 1);
        }, 1000);
        return () => clearInterval(timer);
    }, [locked]);

    const finish = () => {
        const time = Math.max(1, $elapsed.current);
        const previousBest = settings.get(`progressV2.best.${level.id}`, null);
        setSummary({ time, previousBest });
        settings.set(`progressV2.best.${level.id}`, Math.min(time, previousBest ?? time));
        settings.set(`progressV2.completed.${level.id}`, true);
        keepTime(0);
    };

    const commit = next => {
        $board.current = next;
        setBoard(next);
        setHint(current => (current?.targets.some(cell => next[cell] === EMPTY) ? current : null));
        $found.current = foundRegions(puzzle, level, next, $found.current);
        setFound($found.current);
        const won = isSolved(puzzle, next);
        settings.set(`progressV2.found.${level.id}`, won ? [] : $found.current);
        settings.set(`progressV2.boards.${level.id}`, won ? emptyBoard(level.size) : next);
        if (won) finish();
    };

    const snapshot = () => {
        $history.current = [...$history.current.slice(-HISTORY_LIMIT), $board.current];
        setCanUndo(true);
    };

    const paint = (cells, value) => {
        const targets = cells.filter(cell => $board.current[cell] !== CAT);
        if (targets.every(cell => $board.current[cell] === value)) return;
        commit(setCells($board.current, targets, value));
    };

    const toggleMark = cell => {
        const current = $board.current[cell];
        if (current === CAT) return;
        snapshot();
        commit(setCells($board.current, [cell], current === MARK ? EMPTY : MARK));
    };

    const toggleCat = (cell, previous = $board.current[cell]) => {
        // Short buzz on phones that support it.
        navigator.vibrate?.(previous === CAT ? 10 : 25);
        commit(setCells($board.current, [cell], previous === CAT ? EMPTY : CAT));
    };

    const undo = () => {
        const previous = $history.current.pop();
        if (previous === undefined) return;
        setCanUndo($history.current.length > 0);
        commit(previous);
    };

    const reset = () => {
        $history.current = [];
        setCanUndo(false);
        // Starting over after seeing the solution also restarts the clock.
        if (revealed) keepTime(0);
        setRevealed(false);
        commit(emptyBoard(level.size));
    };

    const askHint = () => setHint(getHint(puzzle, level.solution, $board.current));

    const giveUp = () => {
        setHint(null);
        setRevealed(true);
    };

    return {
        puzzle,
        board,
        found,
        $board,
        hint,
        solved,
        summary,
        revealed,
        locked,
        canUndo,
        snapshot,
        paint,
        toggleMark,
        toggleCat,
        undo,
        reset,
        askHint,
        giveUp,
        closeHint: () => setHint(null),
    };
};
