import { useEffect } from 'react';
import { Link } from '@tanstack/react-router';
import { ArrowRightIcon } from '@phosphor-icons/react';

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

            <div role='status' className='flex min-h-24 items-center gap-3'>
                <CatIcon mood={game.solved ? 'happy' : 'open'} className='size-14 shrink-0' />
                <p key={message} className='flex-1 animate-rise rounded-2xl bg-card p-3 text-sm'>
                    {message}
                </p>
            </div>

            <div className='mx-auto w-full max-w-[max(19rem,calc(100dvh-20rem))]'>
                <Board level={TUTORIAL_LEVEL} game={game} finished={Boolean(phase)} />
            </div>

            <div className='flex flex-1 flex-col items-center justify-end gap-3'>
                {game.started && !game.solved && (
                    <p className='text-sm text-muted-foreground'>
                        Paso {game.number} de {game.total}
                    </p>
                )}
                {!game.started && (
                    <Button className='w-full' onClick={game.start}>
                        Empezar
                        <ArrowRightIcon weight='bold' />
                    </Button>
                )}
                {game.solved && (
                    <Button className='w-full' render={<Link to='/' />} nativeButton={false}>
                        Ir a jugar
                        <ArrowRightIcon weight='bold' />
                    </Button>
                )}
            </div>
        </main>
    );
};
