import { CatIcon } from '@/components/cat-icon';
import { MarkIcon } from '@/components/mark-icon';
import { regionColor } from '@/constants/regions';
import { useBoardGestures } from '@/hooks/use-board-gestures';
import { CAT, MARK, conflictsOf } from '@/helpers/board';
import { cn } from '@/helpers/utils';

const VALUE_LABELS = { [CAT]: 'gato', [MARK]: 'marcada' };

// Bigger boards need thinner gaps and tighter corners.
const spacingOf = size => ({
    '--gap': `${Math.max(0.125, 0.5 - size * 0.025)}rem`,
    '--cell-radius': `${Math.max(0.25, 1 - size * 0.06)}rem`,
});

const Cell = ({ cell, size, region, value, conflict, dimmed, targeted, revealed, solved }) => {
    const row = Math.floor(cell / size);
    const col = cell % size;
    const mood = (conflict && 'upset') || (solved && 'happy') || 'open';

    return (
        <button
            type='button'
            data-cell={cell}
            aria-label={`Fila ${row + 1}, columna ${col + 1}, ${VALUE_LABELS[value] ?? 'vacía'}`}
            className={cn(
                'tile relative flex min-h-0 animate-pop-in items-center justify-center rounded-(--cell-radius) bg-(--cell-color) transition-[opacity,filter,scale] duration-200 focus-visible:z-10 focus-visible:outline-3 active:scale-90',
                { 'opacity-30 saturate-50': dimmed, 'bg-destructive': conflict },
            )}
            style={{
                '--cell-color': regionColor(region),
                animationDelay: `${(row + col) * 25}ms`,
            }}
        >
            {value === CAT && (
                <span
                    className={cn('flex size-[92%] animate-cat-pop', {
                        'animate-shake': conflict,
                        'animate-hop': solved,
                    })}
                    style={{ animationDelay: solved ? `${(row + col) * 45}ms` : undefined }}
                >
                    <CatIcon mood={mood} className='size-full' />
                </span>
            )}
            {value === MARK && (
                <MarkIcon
                    className={cn('size-3/5 text-board-ink opacity-70', {
                        'opacity-30': revealed,
                    })}
                />
            )}
            {targeted && (
                <span className='absolute inset-0 animate-pulse rounded-(--cell-radius) border-3 border-dashed border-white outline-2 outline-board-ink' />
            )}
        </button>
    );
};

export const Board = ({ level, game }) => {
    const { size, regions, solution } = level;
    const { board, puzzle, hint, revealed, solved } = game;
    const gestures = useBoardGestures({ size, game });
    const conflicts = conflictsOf(puzzle, board);
    const focus = new Set(hint?.focus);
    const targets = new Set(hint?.targets);

    return (
        <div data-block='Board' className='rounded-3xl bg-board p-2 shadow-xl shadow-black/30'>
            <div
                className='grid aspect-square w-full touch-none grid-cols-(--tracks) grid-rows-(--tracks) gap-(--gap) select-none [-webkit-touch-callout:none]'
                style={{ '--tracks': `repeat(${size}, minmax(0, 1fr))`, ...spacingOf(size) }}
                {...gestures}
            >
                {regions.map((region, cell) => (
                    <Cell
                        key={cell}
                        cell={cell}
                        size={size}
                        region={region}
                        value={revealed ? (solution.has(cell) ? CAT : MARK) : board[cell]}
                        conflict={!revealed && conflicts.has(cell)}
                        dimmed={focus.size > 0 && !focus.has(cell) && !targets.has(cell)}
                        targeted={targets.has(cell)}
                        revealed={revealed}
                        solved={solved}
                    />
                ))}
            </div>
        </div>
    );
};
