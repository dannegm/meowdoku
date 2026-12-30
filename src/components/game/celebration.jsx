import { useEffect, useState } from 'react';
import { Link } from '@tanstack/react-router';
import { ArrowRightIcon, SquaresFourIcon } from '@phosphor-icons/react';

import { CatIcon } from '@/components/cat-icon';
import { Confetti } from '@/components/effects/confetti';
import { Stars } from '@/components/stars';
import { parTime } from '@/helpers/stars';
import { formatTime } from '@/helpers/time';
import { Button } from '@/ui/button';

// A moment to see the last cat land; then confetti and banner come in together.
const REVEAL_MS = 450;

const CHEERS = ['¡Miau-ravilloso!', '¡Purr-fecto!', '¡Qué michi!', '¡Gatástico!', '¡Eso, michi!'];

const Stat = ({ label, value }) => (
    <div className='flex flex-1 flex-col rounded-2xl bg-card p-3'>
        <span className='text-sm text-muted-foreground'>{label}</span>
        <span className='font-heading text-3xl font-semibold tabular-nums'>{value}</span>
    </div>
);

// Says only what was missing for the third star.
const tipFor = (size, { time, hinted }) => {
    const par = formatTime(parTime(size));
    const slow = time > parTime(size);

    if (hinted && slow) return `Resuelve sin pistas en menos de ${par} para ganar 3 estrellas.`;
    if (hinted) return 'Resuelve sin pistas para ganar 3 estrellas.';
    return `Resuelve en menos de ${par} para ganar 3 estrellas.`;
};

const TimeSummary = ({ time, previousBest }) => {
    const isRecord = previousBest !== null && time < previousBest;
    const best = Math.min(time, previousBest ?? time);

    return (
        <div data-block='TimeSummary' className='flex w-full max-w-xs animate-rise flex-col gap-2'>
            <div className='flex gap-2'>
                <Stat label='Tu tiempo' value={formatTime(time)} />
                <Stat label='Mejor tiempo' value={formatTime(best)} />
            </div>
            {isRecord && <span className='text-success'>¡Nuevo récord!</span>}
        </div>
    );
};

export const Celebration = ({ level, next, random, summary, onContinue }) => {
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        const timer = setTimeout(() => setVisible(true), REVEAL_MS);
        return () => clearTimeout(timer);
    }, []);

    return (
        <>
            {visible && <Confetti />}
            {/* Backdrop and content are siblings so the confetti can sit between them. */}
            {visible && (
                <div className='fixed inset-0 z-30 animate-in bg-background/90 duration-500 fade-in-0' />
            )}
            {visible && (
                <div
                    data-block='Celebration'
                    className='fixed inset-0 z-50 flex animate-bounce-in flex-col items-center justify-center gap-4 p-6 text-center'
                >
                    <span className='flex animate-pop-in'>
                        <CatIcon mood='happy' className='size-40 animate-float' />
                    </span>
                    <span className='animate-rise font-heading text-4xl font-bold text-brand'>
                        {CHEERS[(level.number ?? level.id) % CHEERS.length]}
                    </span>
                    <span className='animate-rise text-lg'>
                        {level.date && 'Resolviste el nivel diario'}
                        {!level.date && next && `Resolviste el nivel ${level.id}`}
                        {!level.date && !next && '¡Resolviste el último nivel!'}
                    </span>

                    {summary && (
                        <span className='flex animate-rise flex-col items-center gap-1'>
                            <Stars value={summary.stars} starClassName='size-10' />
                            {summary.stars < 3 && (
                                <span className='text-sm text-muted-foreground'>
                                    {tipFor(level.size, summary)}
                                </span>
                            )}
                        </span>
                    )}

                    {summary && <TimeSummary {...summary} />}

                    <div className='flex w-full max-w-xs flex-col gap-3'>
                        {next && (
                            <Button autoFocus onClick={onContinue}>
                                {random ? 'Otro al azar' : 'Siguiente nivel'}
                                <ArrowRightIcon weight='bold' />
                            </Button>
                        )}
                        <Button variant='secondary' render={<Link to='/' />} nativeButton={false}>
                            <SquaresFourIcon weight='fill' />
                            Ver niveles
                        </Button>
                    </div>
                </div>
            )}
        </>
    );
};
