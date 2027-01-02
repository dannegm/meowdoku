import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearch } from '@tanstack/react-router';
import { ArrowLeftIcon } from '@phosphor-icons/react';

import { NewCat } from '@/components/album/new-cat';
import { UnlockBurst } from '@/components/album/unlock-burst';
import { PlayCat } from '@/components/play-cat';
import { DifficultyBadge } from '@/components/difficulty-badge';
import { Board } from '@/components/game/board';
import { Celebration } from '@/components/game/celebration';
import { GameMessage } from '@/components/game/game-message';
import { GameToolbar } from '@/components/game/game-toolbar';
import { ThemeToggle } from '@/components/layout/theme-toggle';
import { useCatHunt } from '@/hooks/use-cat-hunt';
import { useGame } from '@/hooks/use-game';
import { useSettings } from '@/hooks/use-settings';
import { useWinSequence } from '@/hooks/use-win-sequence';
import { findLevel, randomLevelId } from '@/helpers/levels';
import { playSound } from '@/helpers/sound';
import { NotFoundPage } from '@/pages/not-found';
import { settings } from '@/services/settings';
import { Button } from '@/ui/button';
import { Dialog } from '@/ui/dialog';

const CONFIRMATIONS = {
    reset: {
        title: '¿Limpiar el tablero?',
        description: 'Se borran todos tus gatos y marcas.',
        action: 'Limpiar',
        mood: 'open',
    },
    giveUp: {
        title: '¿Te rindes?',
        description: 'Verás la solución y el nivel no contará como resuelto.',
        action: 'Ver solución',
        mood: 'upset',
    },
};

export const LevelGame = ({ level, random = false }) => {
    const navigate = useNavigate();
    const game = useGame(level);
    const hunt = useCatHunt(level, game.board);
    const phase = useWinSequence(game.solved, level.size);
    const [confirming, setConfirming] = useState(null);
    // Keeps the last content on screen while the sheet animates out.
    const [kind, setKind] = useState('reset');
    // In random mode the next level is another draw, kept while the win screen is up.
    const [drawn] = useState(() => {
        if (random) return randomLevelId(level.id);
        return level.book ? `b${level.number + 1}` : level.id + 1;
    });
    const next = level.date ? null : findLevel(drawn);
    const confirmation = CONFIRMATIONS[kind];

    useEffect(() => {
        if (level.date) return;
        // Each collection remembers its own.
        const key = level.book ? 'lastBookLevelId' : 'lastLevelId';
        settings.set(`progressV4.${key}`, level.id);
    }, [level.id, level.date, level.book]);

    // A new board on screen. The timeout keeps development's double effects from playing it twice.
    useEffect(() => {
        const timer = setTimeout(() => playSound('plop'));
        return () => clearTimeout(timer);
    }, [level.id]);

    // Blocks pull-to-refresh and rubber banding while a board is on screen.
    useEffect(() => {
        const root = document.documentElement;
        root.classList.add('overscroll-none');
        return () => root.classList.remove('overscroll-none');
    }, []);

    const goOn = () => {
        navigate({
            to: '/level/$id',
            params: { id: String(next.id) },
            search: random ? { random: true } : {},
            replace: true,
        });
    };

    const ask = value => {
        setKind(value);
        setConfirming(value);
    };

    const confirm = () => {
        if (confirming === 'reset') game.reset();
        if (confirming === 'giveUp') game.giveUp();
        setConfirming(null);
    };

    return (
        <main className='mx-auto flex min-h-dvh max-w-lg flex-col gap-4 px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(0.5rem,env(safe-area-inset-bottom))]'>
            <header className='flex items-center gap-2'>
                <Button
                    variant='secondary'
                    size='icon'
                    aria-label='Volver a los niveles'
                    render={<Link to='/' />}
                    nativeButton={false}
                >
                    <ArrowLeftIcon weight='bold' />
                </Button>
                <div className='flex-1 text-center'>
                    <h1 className='text-2xl font-semibold'>
                        {level.date ? 'Nivel diario' : `Nivel ${level.number ?? level.id}`}
                    </h1>
                    <p className='flex items-center justify-center gap-2 text-xs text-muted-foreground'>
                        {level.book && <span>Del libro ·</span>}
                        <DifficultyBadge label={level.difficulty} tone={level.tone} />
                        {level.size} × {level.size}
                    </p>
                </div>
                <ThemeToggle />
            </header>

            {/* The spaces above and below center the board; the lower one gives way to a long hint. */}
            <div className='flex flex-1 flex-col gap-3'>
                <div className='flex flex-1 basis-0 flex-col justify-center'>
                    <GameMessage game={game} regions={level.regions} />
                </div>
                <div className='mx-auto w-full max-w-[max(19rem,calc(100dvh-16rem))]'>
                    <Board
                        level={level}
                        game={game}
                        skins={hunt.skins}
                        finished={Boolean(phase)}
                        sneezes
                    />
                </div>
                <div className='flex-1 basis-0' />
            </div>

            <GameToolbar game={game} onReset={() => ask('reset')} onGiveUp={() => ask('giveUp')} />

            <Dialog
                open={Boolean(confirming)}
                onOpenChange={() => setConfirming(null)}
                title={confirmation.title}
                description={confirmation.description}
                art={<PlayCat mood={confirmation.mood} className='size-24' />}
            >
                <Button onClick={confirm}>{confirmation.action}</Button>
                <Button variant='secondary' onClick={() => setConfirming(null)}>
                    Seguir jugando
                </Button>
            </Dialog>

            {hunt.bursting && <UnlockBurst cat={hunt.cat} onDone={hunt.endBurst} />}

            {/* A cat found today is introduced before the usual summary. */}
            {phase === 'done' && hunt.waiting && !hunt.bursting && hunt.cat && (
                <NewCat cat={hunt.cat} onContinue={hunt.saveName} />
            )}

            {phase === 'done' && !hunt.waiting && (
                <Celebration
                    level={level}
                    next={next}
                    random={random}
                    summary={game.summary}
                    onContinue={goOn}
                />
            )}
        </main>
    );
};

export const LevelPage = () => {
    const { id } = useParams({ from: '/level/$id' });
    const { random } = useSearch({ from: '/level/$id' });
    const level = findLevel(id);
    const [bookOwner] = useSettings('bookOwner', false);
    const [admin] = useSettings('admin', false);

    if (!level || (level.book && !bookOwner && !admin)) return <NotFoundPage />;
    return <LevelGame key={level.id} level={level} random={random} />;
};
