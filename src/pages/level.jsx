import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from '@tanstack/react-router';
import { ArrowLeftIcon, CheckCircleIcon } from '@phosphor-icons/react';

import { Board } from '@/components/game/board';
import { GameMessage } from '@/components/game/game-message';
import { GameToolbar } from '@/components/game/game-toolbar';
import { ThemeToggle } from '@/components/layout/theme-toggle';
import { useGame } from '@/hooks/use-game';
import { catsOf } from '@/helpers/board';
import { findLevel } from '@/helpers/levels';
import { NotFoundPage } from '@/pages/not-found';
import { settings } from '@/services/settings';
import { Button } from '@/ui/button';
import { Dialog } from '@/ui/dialog';

const CONFIRMATIONS = {
    reset: {
        title: '¿Reiniciar el nivel?',
        description: 'Se borran todos tus gatos y marcas.',
        action: 'Reiniciar',
    },
    giveUp: {
        title: '¿Rendirte?',
        description: 'Verás la solución y el nivel no contará como resuelto.',
        action: 'Ver solución',
    },
};

const LevelGame = ({ level }) => {
    const navigate = useNavigate();
    const game = useGame(level);
    const [confirming, setConfirming] = useState(null);
    const [winDismissed, setWinDismissed] = useState(game.solved);
    const next = findLevel(level.id + 1);
    const confirmation = CONFIRMATIONS[confirming];

    useEffect(() => {
        settings.set('progress.lastLevelId', level.id);
    }, [level.id]);

    // Blocks pull-to-refresh and rubber banding while a board is on screen.
    useEffect(() => {
        const root = document.documentElement;
        root.classList.add('overscroll-none');
        return () => root.classList.remove('overscroll-none');
    }, []);

    const goNext = () => navigate({ to: '/level/$id', params: { id: String(next.id) } });

    const reset = () => {
        setWinDismissed(false);
        game.reset();
    };

    const confirm = () => {
        if (confirming === 'reset') reset();
        if (confirming === 'giveUp') game.giveUp();
        setConfirming(null);
    };

    return (
        <main className='mx-auto flex min-h-dvh max-w-lg flex-col gap-4 px-2 pt-[max(0.5rem,env(safe-area-inset-top))] pb-[max(0.5rem,env(safe-area-inset-bottom))]'>
            <header className='flex items-center gap-2'>
                <Button
                    variant='ghost'
                    size='icon'
                    aria-label='Volver a los niveles'
                    render={<Link to='/' />}
                    nativeButton={false}
                >
                    <ArrowLeftIcon />
                </Button>
                <div className='flex-1 text-center'>
                    <h1 className='font-heading font-bold'>Nivel {level.id}</h1>
                    <p className='text-xs text-muted-foreground'>
                        {level.difficulty} · {level.size} × {level.size}
                    </p>
                </div>
                <ThemeToggle />
            </header>

            <div className='flex flex-1 flex-col justify-center gap-4'>
                <GameMessage game={game} placed={catsOf(game.board).length} size={level.size} />
                <div className='mx-auto w-full max-w-[65dvh]'>
                    <Board level={level} game={game} />
                </div>
                {game.solved && next && (
                    <Button onClick={goNext}>
                        <CheckCircleIcon weight='fill' />
                        Siguiente nivel
                    </Button>
                )}
            </div>

            <GameToolbar
                game={game}
                onReset={() => (game.solved ? reset() : setConfirming('reset'))}
                onGiveUp={() => setConfirming('giveUp')}
            />

            <Dialog
                open={Boolean(confirmation)}
                onOpenChange={() => setConfirming(null)}
                title={confirmation?.title}
                description={confirmation?.description}
            >
                <Button onClick={confirm}>{confirmation?.action}</Button>
                <Button variant='secondary' onClick={() => setConfirming(null)}>
                    Cancelar
                </Button>
            </Dialog>

            <Dialog
                open={game.solved && !winDismissed}
                onOpenChange={() => setWinDismissed(true)}
                title='¡Miau! Nivel resuelto'
                description={
                    next
                        ? `Completaste el nivel ${level.id}. Sigue el ${next.id}.`
                        : 'Completaste el último nivel.'
                }
            >
                {next && <Button onClick={goNext}>Siguiente nivel</Button>}
                <Button variant='secondary' render={<Link to='/' />} nativeButton={false}>
                    Ver niveles
                </Button>
            </Dialog>
        </main>
    );
};

export const LevelPage = () => {
    const { id } = useParams({ from: '/level/$id' });
    const level = findLevel(id);

    if (!level) return <NotFoundPage />;
    return <LevelGame key={level.id} level={level} />;
};
