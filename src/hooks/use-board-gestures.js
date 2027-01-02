import { useEffect, useRef, useState } from 'react';

import { CAT, EMPTY, MARK } from '@/helpers/board';
import { CATS } from '@/constants/cats';
import { disturb } from '@/helpers/love';
import { meowById } from '@/helpers/meow';
import { endStroke, moveStroke, startStroke } from '@/helpers/petting';
import { playClick, playSound, randomClick } from '@/helpers/sound';

const DOUBLE_TAP_MS = 300;
// Between the clicks of cells painted by the same swipe, so each one is heard.
const CLICK_GAP_MS = 35;
// As long as the purr sample.
const PURR_MS = 3000;

const cellAt = (element, size, event) => {
    const rect = element.getBoundingClientRect();
    const col = Math.floor(((event.clientX - rect.left) / rect.width) * size);
    const row = Math.floor(((event.clientY - rect.top) / rect.height) * size);
    if (row < 0 || col < 0 || row >= size || col >= size) return null;
    return row * size + col;
};

// Every cell crossed between two pointer samples, so fast swipes leave no gaps.
const cellsBetween = (size, from, to) => {
    const [fromRow, fromCol] = [Math.floor(from / size), from % size];
    const [toRow, toCol] = [Math.floor(to / size), to % size];
    const steps = Math.max(Math.abs(toRow - fromRow), Math.abs(toCol - fromCol));
    return Array.from({ length: steps + 1 }, (_, i) => {
        const ratio = steps ? i / steps : 0;
        const row = Math.round(fromRow + (toRow - fromRow) * ratio);
        const col = Math.round(fromCol + (toCol - fromCol) * ratio);
        return row * size + col;
    });
};

// Tap toggles an X, double tap toggles a cat, drag paints (or erases) X marks. Going side to side
// without leaving the cell of a cat strokes it, which changes nothing on the board.
export const useBoardGestures = ({ size, game }) => {
    const $element = useRef(null);
    const $gesture = useRef(null);
    const $lastTap = useRef(null);
    // A tapped cat waits to meow, in case it turns out to be the double tap that removes it.
    const $meow = useRef(null);
    useEffect(() => () => clearTimeout($meow.current), []);
    // The cell of the cat that is purring.
    const [petted, setPetted] = useState(null);
    const $purr = useRef(null);
    useEffect(() => () => clearTimeout($purr.current), []);

    const caress = cell => {
        playSound('purr');
        setPetted(cell);
        clearTimeout($purr.current);
        $purr.current = setTimeout(setPetted, PURR_MS, null);
    };

    // touch-action covers modern browsers; iOS Safari also needs the touchmove cancelled.
    useEffect(() => {
        const element = $element.current;
        const block = event => event.preventDefault();
        element.addEventListener('touchmove', block, { passive: false });
        return () => element.removeEventListener('touchmove', block);
    }, []);

    const onPointerDown = event => {
        if ($gesture.current || event.button !== 0) return;
        const cell = cellAt($element.current, size, event);
        if (cell === null) return;
        const $cat = $element.current.querySelector(`[data-cell="${cell}"] [data-cat]`);
        if ($cat) startStroke(event.clientX);
        // A finished board can't be played, but its cats can still be stroked.
        if (game.locked && !$cat) return;
        // One click sample for the whole gesture, swipes included. A cat answers with its meow once
        // the tap ends instead.
        const click = randomClick();
        if (game.$board.current[cell] !== CAT && !game.locked) playSound(click);
        $element.current.setPointerCapture(event.pointerId);
        $gesture.current = {
            pointerId: event.pointerId,
            click,
            start: cell,
            last: cell,
            dragging: false,
            locked: game.locked,
            value: game.$board.current[cell] === MARK ? EMPTY : MARK,
        };
    };

    const onPointerMove = event => {
        const gesture = $gesture.current;
        if (!gesture || gesture.pointerId !== event.pointerId) return;
        const cell = cellAt($element.current, size, event);
        if (!gesture.dragging && cell === gesture.start && moveStroke(event.clientX)) {
            gesture.petted = true;
            caress(cell);
        }
        // Once it is a caress, straying into the next cell paints nothing.
        if (gesture.petted || gesture.locked) return;
        if (cell === null || cell === gesture.last) return;

        if (!gesture.dragging) {
            gesture.dragging = true;
            $lastTap.current = null;
            game.snapshot();
        }
        const cells = cellsBetween(size, gesture.last, cell);
        // One click for each cell the swipe changes; the first one clicked when it was pressed.
        cells
            .slice(1)
            .filter(item => ![CAT, gesture.value].includes(game.$board.current[item]))
            .forEach((item, index) => setTimeout(playSound, index * CLICK_GAP_MS, gesture.click));
        game.paint(cells, gesture.value);
        gesture.last = cell;
    };

    const onPointerUp = event => {
        const gesture = $gesture.current;
        if (!gesture || gesture.pointerId !== event.pointerId) return;
        $gesture.current = null;
        endStroke();
        // A caress is not the first half of a double tap.
        if (gesture.petted) return ($lastTap.current = null);
        if (gesture.dragging || gesture.locked) return;

        const cell = gesture.start;
        const tap = $lastTap.current;
        if (tap?.cell === cell && event.timeStamp - tap.time < DOUBLE_TAP_MS) {
            // The first tap already took the undo snapshot, except on a cat, which it ignores.
            $lastTap.current = null;
            clearTimeout($meow.current);
            if (tap.previous === CAT) game.snapshot();
            game.toggleCat(cell, tap.previous);
            return;
        }

        const previous = game.$board.current[cell];
        $lastTap.current = { cell, time: event.timeStamp, previous };
        // A cat ignores single taps; only a second tap removes it.
        if (previous !== CAT) return game.toggleMark(cell);
        const drawn = $element.current.querySelector(`[data-cell="${cell}"] [data-cat]`);
        clearTimeout($meow.current);
        $meow.current = setTimeout(() => {
            const cat = CATS.find(item => item.id === drawn?.dataset.cat);
            if (cat) disturb(cat);
            meowById(drawn?.dataset.cat);
        }, DOUBLE_TAP_MS);
    };

    const onPointerCancel = () => {
        endStroke();
        $gesture.current = null;
    };

    // Keyboard: Space marks, Enter places a cat.
    const onKeyDown = event => {
        const cell = Number(event.target.dataset.cell);
        if (game.locked || Number.isNaN(cell) || !['Enter', ' '].includes(event.key)) return;
        event.preventDefault();
        playClick();
        if (event.key === ' ') return game.toggleMark(cell);
        game.snapshot();
        game.toggleCat(cell);
    };

    return {
        petted,
        ref: $element,
        onPointerDown,
        onPointerMove,
        onPointerUp,
        onPointerCancel,
        onKeyDown,
        onContextMenu: event => event.preventDefault(),
    };
};
