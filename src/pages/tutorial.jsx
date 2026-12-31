import { useEffect } from 'react';
import { Link } from '@tanstack/react-router';
import { ArrowLeftIcon, ArrowRightIcon } from '@phosphor-icons/react';

import { CatIcon } from '@/components/cat-icon';
import { Board } from '@/components/game/board';
import { PageHeader } from '@/components/layout/page-header';
import { TUTORIAL_LEVEL } from '@/helpers/tutorial';
import { useTutorial } from '@/hooks/use-tutorial';
import { useWinSequence } from '@/hooks/use-win-sequence';
import { Button } from '@/ui/button';

const INTRO =
    'Pon un gato en cada fila, en cada columna y en cada color, sin que se toquen. Vamos a resolver uno juntos.';
const OUTRO = '¡Listo! Ya sabes jugar. Si te atoras en un nivel, pide una pista.';

export const TutorialPage = () => {
    const game = useTutorial();
    const phase = useWinSequence(game.solved, TUTORIAL_LEVEL.size);

    // Blocks pull-to-refresh and rubber banding while a board is on screen.
    useEffect(() => {
        const root = document.documentElement;
        root.classList.add('overscroll-none');
        return () => root.classList.remove('overscroll-none');
    }, []);

    const message = (!game.started && INTRO) || (game.solved && OUTRO) || game.step.message;

    return (
        <main className='mx-auto flex min-h-dvh max-w-lg flex-col gap-4 px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))]'>
            <PageHeader title='Cómo jugar' />

            {/* Both this box and the row of buttons keep their height, so nothing below or above
                moves as the texts change. */}
            <div role='status' className='flex h-32 shrink-0 items-center gap-3'>
                <CatIcon mood={game.solved ? 'happy' : 'open'} className='size-14 shrink-0' />
                <p className='flex h-full flex-1 items-center rounded-2xl bg-card p-3 text-sm'>
                    <span key={message} className='animate-in duration-300 fade-in-0'>
                        {message}
                    </span>
                </p>
            </div>

            <div className='mx-auto w-full max-w-[max(19rem,calc(100dvh-20rem))]'>
                <Board level={TUTORIAL_LEVEL} game={game} finished={Boolean(phase)} />
            </div>

            <div className='flex flex-1 items-end gap-2'>
                <Button
                    variant='secondary'
                    size='icon'
                    className='size-13'
                    aria-label='Paso anterior'
                    disabled={!game.started}
                    onClick={game.back}
                >
                    <ArrowLeftIcon weight='bold' />
                </Button>
                <div className='flex h-13 flex-1 items-center justify-center'>
                    {!game.started && (
                        <Button className='w-full animate-beckon' onClick={game.start}>
                            Empezar
                            <ArrowRightIcon weight='bold' />
                        </Button>
                    )}
                    {game.started && !game.solved && (
                        <p className='text-sm text-muted-foreground'>
                            Paso {game.number} de {game.total}
                        </p>
                    )}
                    {game.solved && (
                        <Button className='w-full' render={<Link to='/' />} nativeButton={false}>
                            Ir a jugar
                            <ArrowRightIcon weight='bold' />
                        </Button>
                    )}
                </div>
            </div>
        </main>
    );
};
