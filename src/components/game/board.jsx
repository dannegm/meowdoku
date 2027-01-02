import { useEffect, useRef } from 'react';

import { BoardCat } from '@/components/game/board-cat';
import { MarkIcon } from '@/components/mark-icon';
import { regionColor, regionInk } from '@/constants/regions';
import { useBoardGestures } from '@/hooks/use-board-gestures';
import { useSettings } from '@/hooks/use-settings';
import { SWEEP_STEP_MS } from '@/hooks/use-win-sequence';
import { CAT, MARK } from '@/helpers/board';
import { cn } from '@/helpers/utils';

const VALUE_LABELS = { [CAT]: 'gato', [MARK]: 'marcada' };

// Bigger boards need thinner gaps and tighter corners.
const spacingOf = size => {
    const gap = Math.max(0.125, 0.5 - size * 0.025);
    const radius = Math.max(0.25, 1 - size * 0.06);

    return {
        '--gap': `${gap}rem`,
        '--cell-radius': `${radius}rem`,
        // Colorblind mode: extra room around each region and rounder region corners.
        '--split': `${gap * 0.6}rem`,
        '--corner': `${radius * 2.2}rem`,
    };
};

// Sides of a cell that face another region or the edge of the board.
const edgesOf = (size, regions, cell) => {
    const region = regions[cell];
    const col = cell % size;

    return {
        top: regions[cell - size] !== region,
        bottom: regions[cell + size] !== region,
        left: col === 0 || regions[cell - 1] !== region,
        right: col === size - 1 || regions[cell + 1] !== region,
    };
};

const Cell = ({
    cell,
    skin,
    size,
    region,
    edges,
    value,
    wrong,
    dimmed,
    targeted,
    soft,
    cross,
    petted,
    revealed,
    solved,
    $landed,
    sneezes,
    onLand,
}) => {
    const row = Math.floor(cell / size);
    const col = cell % size;
    const mood = (wrong && 'upset') || ((solved || petted) && 'happy') || 'open';
    const sweepDelay = `${(row + col) * SWEEP_STEP_MS}ms`;

    return (
        <button
            type='button'
            data-cell={cell}
            data-region={region}
            aria-label={`Fila ${row + 1}, columna ${col + 1}, ${VALUE_LABELS[value] ?? 'vacía'}`}
            className={cn(
                'relative flex min-h-0 items-center justify-center rounded-(--cell-radius) bg-(--cell-color) transition-[opacity,filter,scale] duration-200 focus-visible:z-10 focus-visible:outline-3 active:scale-90 has-data-sneezing:z-20',
                {
                    'opacity-30 saturate-50': dimmed && !soft,
                    // Lighter, for when the colors still have to be told apart.
                    'opacity-60': dimmed && soft,
                    'bg-destructive': wrong,
                    // Each cell jumps as the shine reaches it.
                    'animate-pop-in': !solved,
                    'z-10 animate-hop': solved,
                },
                edges && {
                    'mt-(--split)': edges.top,
                    'mb-(--split)': edges.bottom,
                    'ml-(--split)': edges.left,
                    'mr-(--split)': edges.right,
                    'rounded-tl-(--corner)': edges.top && edges.left,
                    'rounded-tr-(--corner)': edges.top && edges.right,
                    'rounded-bl-(--corner)': edges.bottom && edges.left,
                    'rounded-br-(--corner)': edges.bottom && edges.right,
                },
            )}
            style={{
                '--cell-color': regionColor(region),
                '--ink': regionInk(region),
                animationDelay: solved ? sweepDelay : `${(row + col) * 25}ms`,
            }}
        >
            {value === CAT && (
                <span
                    className={cn('relative flex size-[83%]', {
                        'animate-wiggle-in': !solved && !wrong,
                        'animate-shake': wrong,
                        'animate-wiggle': solved,
                    })}
                    style={{ animationDelay: solved ? sweepDelay : undefined }}
                >
                    <BoardCat
                        size={size}
                        sneezes={sneezes}
                        onLand={cat => onLand?.(cell, cat)}
                        region={region}
                        drawn={skin}
                        vocal={() => $landed.current && !wrong && !revealed}
                        mood={mood}
                        className='size-full'
                    />
                </span>
            )}
            {value === MARK && (
                <MarkIcon
                    className={cn('size-3/5 text-(--ink) opacity-80', {
                        'opacity-30': revealed,
                    })}
                />
            )}
            {solved && value !== CAT && value !== MARK && (
                <span
                    className='flex size-3/5 animate-pop-in items-center justify-center'
                    style={{ animationDelay: sweepDelay }}
                >
                    <MarkIcon className='size-full text-(--ink) opacity-80' />
                </span>
            )}
            {solved && (
                <span
                    aria-hidden='true'
                    className='pointer-events-none absolute inset-0 animate-shine rounded-[inherit] bg-white'
                    style={{ animationDelay: sweepDelay }}
                />
            )}
            {targeted && !cross && (
                <span className='absolute size-2/5 animate-pulse rounded-full bg-board-ink ring-2 ring-white' />
            )}
            {/* Where an X is wanted, the pointer is a small one. */}
            {targeted && cross && (
                <span className='absolute size-1/3 animate-pulse'>
                    {/* A wider white X underneath outlines it, like the ring of the circle. */}
                    <MarkIcon
                        strokeWidth='17'
                        className='absolute inset-0 size-full overflow-visible text-white'
                    />
                    <MarkIcon
                        strokeWidth='12'
                        className='absolute inset-0 size-full overflow-visible text-board-ink'
                    />
                </span>
            )}
        </button>
    );
};

export const Board = ({ level, game, skins, finished, sneezes }) => {
    const { size, regions, solution } = level;
    const { board, hint, revealed } = game;
    const { petted, ...gestures } = useBoardGestures({ size, game });
    // False while the saved cats are drawn for the first time.
    const $landed = useRef(false);
    useEffect(() => {
        $landed.current = true;
    }, []);
    const [colorblindMode] = useSettings('colorblindMode', false);
    const focus = new Set(hint?.focus);
    const targets = new Set(hint?.targets);

    return (
        // The frame follows the corner cells: their radius plus the padding around them.
        <div
            data-block='Board'
            className={cn('rounded-[calc(var(--cell-radius)+0.375rem)] bg-board p-1.5', {
                'rounded-[calc(var(--corner)+var(--split)+0.375rem)]': colorblindMode,
            })}
            style={spacingOf(size)}
        >
            <div
                className='relative grid aspect-square w-full touch-none grid-cols-(--tracks) grid-rows-(--tracks) gap-(--gap) select-none [-webkit-touch-callout:none]'
                style={{ '--tracks': `repeat(${size}, minmax(0, 1fr))` }}
                {...gestures}
            >
                {regions.map((region, cell) => (
                    <Cell
                        key={cell}
                        cell={cell}
                        skin={game.gifts?.[cell] ?? skins?.[cell]}
                        size={size}
                        region={region}
                        edges={colorblindMode ? edgesOf(size, regions, cell) : null}
                        value={revealed ? (solution.has(cell) ? CAT : MARK) : board[cell]}
                        wrong={!revealed && board[cell] === CAT && !solution.has(cell)}
                        dimmed={focus.size > 0 && !focus.has(cell) && !targets.has(cell)}
                        targeted={targets.has(cell) && !(hint.cross && board[cell] === MARK)}
                        soft={hint?.soft}
                        cross={hint?.cross}
                        petted={petted === cell}
                        revealed={revealed}
                        solved={finished}
                        $landed={$landed}
                        sneezes={sneezes}
                        onLand={game.shareLove}
                    />
                ))}
            </div>
        </div>
    );
};
