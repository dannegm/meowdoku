import { useEffect, useRef, useState } from 'react';

import {
    CAT,
    EMPTY,
    MARK,
    emptyBoard,
    foundRegions,
    isSolved,
    setCells,
} from '@/helpers/board';
import { CATS } from '@/constants/cats';
import { isHaku, isPan } from '@/helpers/duo';
import { getHint } from '@/helpers/hints';
import { puzzleOf } from '@/helpers/levels';
import { LOVE_MIN_SIZE, isLoved, spend } from '@/helpers/love';
import { playSound } from '@/helpers/sound';
import { starsFor } from '@/helpers/stars';
import { settings } from '@/services/settings';

const HISTORY_LIMIT = 200;

const isDuo = cat => isPan(cat) || isHaku(cat);
// Pan for Haku and Haku for Pan.
const partnerOf = cat => isDuo(cat) && CATS.find(other => isDuo(other) && other.id !== cat.id);

export const useGame = level => {
    const [puzzle] = useState(() => puzzleOf(level));
    const [board, setBoard] = useState(() => {
        const saved = settings.get(`progressV4.boards.${level.id}`);
        const usable = saved?.length === level.size ** 2 && !isSolved(puzzle, saved);
        return usable ? saved : emptyBoard(level.size);
    });
    const [found, setFound] = useState(() => {
        const saved = settings.get(`progressV4.found.${level.id}`, []);
        return foundRegions(level, board, saved);
    });
    const [hint, setHint] = useState(null);
    const [revealed, setRevealed] = useState(false);
    const [canUndo, setCanUndo] = useState(false);

    // Gestures fire faster than renders, so the refs are the source of truth.
    const $board = useRef(board);
    const $history = useRef([]);
    const $found = useRef(found);
    // The cat that love brought: its cell, and whether it may bring one more.
    const $gift = useRef(null);
    // Who the brought cats are, by cell, where love chose it.
    const [gifts, setGifts] = useState({});

    const solved = isSolved(puzzle, board);
    const locked = solved || revealed;

    const [summary, setSummary] = useState(null);
    const $elapsed = useRef(settings.get(`progressV4.elapsed.${level.id}`, 0));

    const keepTime = seconds => {
        $elapsed.current = seconds;
        settings.set(`progressV4.elapsed.${level.id}`, seconds);
    };

    // Seconds spent playing: stops once the level is over or the app is in the background.
    useEffect(() => {
        if (locked) return;
        const timer = setInterval(() => {
            if (document.visibilityState === 'visible') keepTime($elapsed.current + 1);
        }, 1000);
        return () => clearInterval(timer);
    }, [locked]);

    // The daily level keeps its own record, apart from the numbered ones.
    const record = (time, stars) => {
        if (level.date) {
            const path = `progressV4.daily.done.${level.date}`;
            const previous = settings.get(path);
            settings.set(path, {
                time: Math.min(time, previous?.time ?? time),
                stars: Math.max(stars, previous?.stars ?? stars),
            });
            return previous?.time ?? null;
        }

        const previousBest = settings.get(`progressV4.best.${level.id}`, null);
        const previousStars = settings.get(`progressV4.stars.${level.id}`, 0);
        settings.set(`progressV4.best.${level.id}`, Math.min(time, previousBest ?? time));
        settings.set(`progressV4.stars.${level.id}`, Math.max(stars, previousStars));
        settings.set(`progressV4.completed.${level.id}`, true);
        return previousBest;
    };

    const markHinted = value => settings.set(`progressV4.hinted.${level.id}`, value);

    const finish = () => {
        playSound('spell');
        const time = Math.max(1, $elapsed.current);
        const hinted = settings.get(`progressV4.hinted.${level.id}`, false);
        const stars = starsFor({ size: level.size, time, hinted });
        setSummary({ time, stars, hinted, previousBest: record(time, stars) });
        markHinted(false);
        keepTime(0);
    };

    const commit = next => {
        $board.current = next;
        setBoard(next);
        setGifts(current =>
            Object.fromEntries(Object.entries(current).filter(([cell]) => next[cell] === CAT)),
        );
        setHint(current => (current?.targets.some(cell => next[cell] === EMPTY) ? current : null));
        $found.current = foundRegions(level, next, $found.current);
        setFound($found.current);
        const won = isSolved(puzzle, next);
        settings.set(`progressV4.found.${level.id}`, won ? [] : $found.current);
        settings.set(`progressV4.boards.${level.id}`, won ? emptyBoard(level.size) : next);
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

    // With the setting on, a correct cat crosses out everything it rules out.
    const withAutoMarks = (next, cat) => {
        if (!level.solution.has(cat) || !settings.get('autoMark', false)) return next;
        const free = puzzle.seen[cat].filter(cell => next[cell] === EMPTY);
        if (free.length) playSound('shine');
        return setCells(next, free, MARK);
    };

    const toggleCat = (cell, previous = $board.current[cell]) => {
        // Short buzz on phones that support it.
        navigator.vibrate?.(previous === CAT ? 10 : 25);
        const next = setCells($board.current, [cell], previous === CAT ? EMPTY : CAT);
        // Same rule as the board's red cell.
        if (previous !== CAT && !level.solution.has(cell)) playSound('angry');
        commit(previous === CAT ? next : withAutoMarks(next, cell));
    };

    // A charged cat that lands right brings another one, with its X's even without auto-mark. It is
    // part of the same move, so undo takes both. True when it does. The brought cat brings no
    // other, except between Pan and Haku: with both charged, one brings the other and that one
    // brings one more. The daily level draws its own cats, so there it is a matter of luck.
    const shareLove = (cell, cat) => {
        const gift = $gift.current?.cell === cell ? $gift.current : null;
        $gift.current = null;
        if (gift && !(gift.chains && isDuo(cat))) return false;
        if (level.size < LOVE_MIN_SIZE || !isLoved(cat)) return false;

        const missing = [...level.solution].filter(item => $board.current[item] !== CAT);
        // Nothing left to bring: the love is kept for another board.
        if (!missing.length) return false;

        const target = missing[Math.floor(Math.random() * missing.length)];
        const next = setCells($board.current, [target], CAT);
        const free = puzzle.seen[target].filter(item => next[item] === EMPTY);
        spend(cat);
        $gift.current = { cell: target, chains: isDuo(cat) };
        const partner = partnerOf(cat);
        if (partner && isLoved(partner) && !level.date) {
            setGifts(current => ({ ...current, [target]: partner }));
        }
        playSound('shine');
        commit(setCells(next, free, MARK));
        return true;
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

    const askHint = () => {
        markHinted(true);
        setHint(getHint(puzzle, level.solution, $board.current));
    };

    const giveUp = () => {
        markHinted(true);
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
        gifts,
        canUndo,
        snapshot,
        paint,
        toggleMark,
        toggleCat,
        shareLove,
        undo,
        reset,
        askHint,
        giveUp,
        closeHint: () => setHint(null),
    };
};
