import { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { PlayIcon } from '@phosphor-icons/react';

import { LiveCat } from '@/components/live-cat';
import { MarkIcon } from '@/components/mark-icon';
import { CATS } from '@/constants/cats';
import { regionColor } from '@/constants/regions';
import { cn } from '@/helpers/utils';

const TILES = [0, 0, 1, 12, 3, 1, 12, 12, 1];
const CENTER = 4;
// The X's appear around the cat, clockwise from the top left corner.
const AROUND = [0, 1, 2, 5, 8, 7, 6, 3];
const HOSTS = CATS.filter(cat => ['negro', 'blanco'].includes(cat.id));

// A tiny board that plays the main rule in a loop: a cat lands and nothing may touch it.
const DemoBoard = () => {
    const [turn, setTurn] = useState(() => Math.floor(Math.random() * HOSTS.length));
    // The cat changes between loops, while it's still invisible. The cat's own blink bubbles up.
    const takeTurns = event => {
        if (event.target === event.currentTarget) setTurn(value => (value + 1) % HOSTS.length);
    };

    return (
        <span className='grid size-28 shrink-0 grid-cols-3 grid-rows-3 gap-1 rounded-2xl bg-board p-1.5'>
            {TILES.map((region, cell) => (
                <span
                    key={cell}
                    className='flex min-h-0 min-w-0 items-center justify-center rounded-lg bg-(--region-color)'
                    style={{ '--region-color': regionColor(region) }}
                >
                    <span
                        className={cn('flex animate-demo items-center justify-center', {
                            'size-full': cell === CENTER,
                            'size-1/2': cell !== CENTER,
                        })}
                        style={{ animationDelay: `${(AROUND.indexOf(cell) + 1) * 0.12 + 0.3}s` }}
                        onAnimationIteration={cell === CENTER ? takeTurns : undefined}
                    >
                        {cell === CENTER && <LiveCat cat={HOSTS[turn]} className='size-4/5' />}
                        {cell !== CENTER && <MarkIcon className='size-full text-board-ink' />}
                    </span>
                </span>
            ))}
        </span>
    );
};

export const TutorialCard = () => (
    <Link
        to='/tutorial'
        data-block='TutorialCard'
        className='flex items-center gap-4 rounded-3xl bg-tutorial p-3 text-tutorial-foreground transition-[scale] outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-95'
    >
        <DemoBoard />
        <span className='flex flex-1 flex-col items-start gap-1'>
            <span className='font-heading text-2xl leading-tight font-semibold'>¿Cómo jugar?</span>
            <span className='text-sm text-pretty opacity-90'>Aprende en un minuto</span>
            <span className='mt-1 flex items-center gap-1.5 rounded-full bg-tutorial-foreground px-3 py-1.5 text-sm font-bold text-tutorial'>
                <PlayIcon weight='fill' className='size-4' />
                Ver tutorial
            </span>
        </span>
    </Link>
);
