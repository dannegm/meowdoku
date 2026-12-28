import { useEffect, useState } from 'react';
import { Link } from '@tanstack/react-router';
import { SquaresFourIcon } from '@phosphor-icons/react';

import { CatIcon } from '@/components/cat-icon';
import { Confetti } from '@/components/effects/confetti';
import { Button } from '@/ui/button';

// Lets the board cats hop on their own before the banner covers them.
const REVEAL_MS = 900;
const ADVANCE_MS = 2600;

const CHEERS = ['¡Miau-ravilloso!', '¡Purr-fecto!', '¡Qué michi!', '¡Gatástico!', '¡Eso, michi!'];

// Win screen that moves on by itself; a tap skips the wait.
export const Celebration = ({ level, next, onContinue }) => {
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        const timer = setTimeout(() => setVisible(true), REVEAL_MS);
        return () => clearTimeout(timer);
    }, []);

    useEffect(() => {
        if (!visible) return;
        const timer = setTimeout(onContinue, ADVANCE_MS);
        return () => clearTimeout(timer);
    }, [visible]);

    return (
        <>
            <Confetti />
            {visible && (
                <div
                    data-block='Celebration'
                    className='fixed inset-0 z-40 flex animate-in flex-col items-center justify-center gap-4 bg-background/90 p-6 text-center fade-in-0'
                >
                    <button
                        type='button'
                        autoFocus
                        onClick={onContinue}
                        className='flex flex-col items-center gap-4 outline-none'
                    >
                        <span className='flex animate-pop-in'>
                            <CatIcon mood='happy' className='size-44 animate-float' />
                        </span>
                        <span className='animate-rise font-heading text-4xl font-bold text-brand'>
                            {CHEERS[level.id % CHEERS.length]}
                        </span>
                        <span className='animate-rise text-lg [animation-delay:120ms]'>
                            {next ? `Vamos al nivel ${next.id}` : '¡Resolviste el último nivel!'}
                        </span>
                        <span className='h-3 w-48 overflow-hidden rounded-full bg-board'>
                            <span
                                className='block h-full origin-left animate-countdown rounded-full bg-success'
                                style={{ animationDuration: `${ADVANCE_MS}ms` }}
                            />
                        </span>
                    </button>
                    <Button variant='secondary' render={<Link to='/' />} nativeButton={false}>
                        <SquaresFourIcon weight='fill' />
                        Ver niveles
                    </Button>
                </div>
            )}
        </>
    );
};
