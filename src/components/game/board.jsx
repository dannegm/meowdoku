import { XIcon } from '@phosphor-icons/react';

import { CatIcon } from '@/components/cat-icon';
import { regionColor } from '@/constants/regions';
import { useBoardGestures } from '@/hooks/use-board-gestures';
import { CAT, MARK, conflictsOf } from '@/helpers/board';
import { cn } from '@/helpers/utils';

const VALUE_LABELS = { [CAT]: 'gato', [MARK]: 'marcada' };

export const Board = ({ level, game }) => {
    const { size, regions, solution } = level;
    const { board, puzzle, hint, revealed, solved } = game;
    const gestures = useBoardGestures({ size, game });
    const conflicts = conflictsOf(puzzle, board);
    const focus = new Set(hint?.focus);
    const targets = new Set(hint?.targets);

    return (
        <div
            data-block='Board'
            className='grid aspect-square w-full touch-none grid-cols-(--columns) grid-rows-(--columns) overflow-hidden rounded-xl border-3 border-board-line bg-board-line text-board-ink select-none [-webkit-touch-callout:none]'
            style={{ '--columns': `repeat(${size}, minmax(0, 1fr))` }}
            {...gestures}
        >
            {regions.map((region, cell) => {
                const col = cell % size;
                const value = revealed ? (solution.has(cell) ? CAT : MARK) : board[cell];

                return (
                    <button
                        key={cell}
                        type='button'
                        data-cell={cell}
                        aria-label={`Fila ${Math.floor(cell / size) + 1}, columna ${col + 1}, ${VALUE_LABELS[value] ?? 'vacía'}`}
                        className={cn(
                            'relative flex items-center justify-center border-board-line/25 bg-(--cell-color) focus-visible:z-10 focus-visible:outline-2 focus-visible:-outline-offset-2',
                            {
                                'border-r': col < size - 1,
                                'border-b': cell < size * (size - 1),
                                'border-r-2 border-r-board-line':
                                    col < size - 1 && regions[cell + 1] !== region,
                                'border-b-2 border-b-board-line':
                                    cell < size * (size - 1) && regions[cell + size] !== region,
                                'brightness-50':
                                    focus.size > 0 && !focus.has(cell) && !targets.has(cell),
                                'bg-destructive': !revealed && conflicts.has(cell),
                            },
                        )}
                        style={{ '--cell-color': regionColor(region) }}
                    >
                        {value === CAT && (
                            <CatIcon
                                className={cn('size-4/5 animate-in zoom-in-50', {
                                    'animate-bounce': solved,
                                })}
                            />
                        )}
                        {value === MARK && (
                            <XIcon
                                weight='bold'
                                className={cn('size-1/2', { 'opacity-40': revealed })}
                            />
                        )}
                        {targets.has(cell) && (
                            <span className='absolute inset-0.5 animate-pulse rounded-sm border-2 border-dashed border-board-ink' />
                        )}
                    </button>
                );
            })}
        </div>
    );
};
