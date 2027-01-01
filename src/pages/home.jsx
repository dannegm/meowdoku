import { useRef } from 'react';
import { Link, useNavigate } from '@tanstack/react-router';
import {
    BookOpenIcon,
    CatIcon,
    GearSixIcon,
    HeartIcon,
    PawPrintIcon,
    PlayIcon,
    ShuffleIcon,
    StarIcon,
} from '@phosphor-icons/react';

import { HomeLink } from '@/components/book/home-link';
import { DailyCard } from '@/components/levels/daily-card';
import { TutorialCard } from '@/components/levels/tutorial-card';
import { LevelCard } from '@/components/levels/level-card';
import { LevelTabs } from '@/components/levels/level-tabs';
import { DifficultyBadge } from '@/components/difficulty-badge';
import { UnlockHint } from '@/components/levels/unlock-hint';
import { LogoCat } from '@/components/layout/logo-cat';
import { ScrollButtons } from '@/components/layout/scroll-buttons';
import { ThemeToggle } from '@/components/layout/theme-toggle';
import { defaultSettings } from '@/constants/default-settings';
import { useSettings } from '@/hooks/use-settings';
import {
    BOOK_GROUPS,
    BOOK_LEVELS,
    BOSS,
    LEVELS,
    LEVEL_GROUPS,
    randomLevelId,
} from '@/helpers/levels';
import { starsOf } from '@/helpers/stars';
import { unlockedLevels } from '@/helpers/unlock';
import { Button } from '@/ui/button';

// Of the levels that can be played: the last one if still unsolved, otherwise the first unsolved.
const nextLevel = (levels, completed, lastId) => {
    const pending = levels.filter(level => !completed[level.id]);
    return pending.find(level => level.id === lastId) ?? pending[0];
};

export const HomePage = () => {
    const navigate = useNavigate();
    const $scroller = useRef(null);
    const [progress] = useSettings('progressV4', defaultSettings.progressV4);
    const { ids, remaining, batch } = unlockedLevels(progress.completed);
    const [admin] = useSettings('admin', false);
    const [bookOwner] = useSettings('bookOwner', false);
    const [homeTab, setHomeTab] = useSettings('homeTab', 'app');
    const hasBook = bookOwner || admin;
    const inBook = hasBook && homeTab === 'book';
    // What the progress bar and the list are about. The book's levels are all open.
    const total = inBook ? BOOK_LEVELS : LEVELS;
    const done = total.filter(level => progress.completed[level.id]).length;
    const resume = inBook
        ? nextLevel(BOOK_LEVELS, progress.completed, progress.lastBookLevelId)
        : nextLevel(
              LEVELS.filter(level => ids.has(level.id)),
              progress.completed,
              progress.lastLevelId,
          );
    const shows = level => admin || ids.has(level.id);
    const appGroups = LEVEL_GROUPS.map(group => ({
        ...group,
        levels: group.levels.filter(shows),
    })).filter(group => group.levels.length);
    const groups = inBook ? BOOK_GROUPS : appGroups;
    const stars = total.reduce((total, level) => total + starsOf(progress, level), 0);

    // Picked on tap, so every visit is a new draw.
    const playRandom = () =>
        navigate({
            to: '/level/$id',
            params: { id: String(randomLevelId()) },
            search: { random: true },
        });

    // The list scrolls inside its own box, which starts below the status bar, so nothing can show
    // above the sticky headers: iOS Safari draws the document's scroll behind that bar.
    return (
        <div className='flex h-dvh flex-col pt-[env(safe-area-inset-top)]'>
            <div
                ref={$scroller}
                data-block='HomeScroll'
                data-scroll-restoration-id='home'
                className='min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain'
            >
                <main className='mx-auto flex max-w-lg flex-col gap-4 px-4 pt-4 pb-32'>
                    <header className='flex items-center gap-2'>
                        <LogoCat />
                        <h1 className='flex-1 text-3xl font-semibold'>purrdoku</h1>
                        <ThemeToggle />
                        <Button
                            variant='secondary'
                            size='icon'
                            aria-label='Ajustes'
                            render={<Link to='/settings' />}
                            nativeButton={false}
                        >
                            <GearSixIcon weight='fill' />
                        </Button>
                    </header>

                    <div data-block='Progress' className='flex flex-col gap-2'>
                        <p className='flex justify-between text-sm whitespace-nowrap text-muted-foreground'>
                            <span className='flex items-center gap-1'>
                                <PawPrintIcon weight='fill' className='size-4 text-brand' />
                                {done} de {total.length} resueltos
                            </span>
                            <span className='flex items-center gap-1'>
                                <StarIcon weight='fill' className='size-4 text-brand' />
                                {stars} de {total.length * 3}
                            </span>
                        </p>

                        <span className='h-1.5 shrink-0 overflow-hidden rounded-full bg-muted'>
                            <span
                                className='block h-full w-(--done) rounded-full bg-success transition-[width] duration-500'
                                style={{ '--done': `${(done / total.length) * 100}%` }}
                            />
                        </span>
                    </div>

                    <p className='text-sm text-muted-foreground'>
                        Un gato por fila, columna y color, sin tocarse. Toca para marcar y da doble
                        toque para poner un gato.
                    </p>

                    <TutorialCard />

                    <DailyCard done={progress.daily?.done} />

                    <Button variant='secondary' onClick={playRandom}>
                        <ShuffleIcon weight='bold' />
                        Nivel al azar
                    </Button>

                    {/* Sets the list apart from the random button above it. */}
                    <h2 className='pt-4 text-lg font-semibold'>Niveles</h2>

                    {hasBook && <LevelTabs value={inBook ? 'book' : 'app'} onChange={setHomeTab} />}

                    <div data-block='LevelGroups' className='-mb-4 pt-2'>
                        {groups.map(group => (
                            <section
                                key={group.size}
                                data-current-section={
                                    group.levels.some(level => level.id === resume?.id) || undefined
                                }
                                className='flex flex-col gap-1'
                            >
                                <h2 className='sticky top-0 z-20 -mx-4 flex items-center justify-between bg-background px-4 py-2 text-lg font-semibold'>
                                    {group.size} × {group.size}
                                    <DifficultyBadge label={group.difficulty} tone={group.tone} />
                                </h2>
                                <div className='grid grid-cols-3 gap-2 pb-6'>
                                    {group.levels.map((level, index) => (
                                        <LevelCard
                                            key={level.id}
                                            level={level}
                                            completed={Boolean(progress.completed[level.id])}
                                            stars={starsOf(progress, level)}
                                            current={level.id === resume?.id}
                                            delay={index * 40}
                                            hidden={!level.book && !ids.has(level.id)}
                                        />
                                    ))}
                                </div>
                            </section>
                        ))}
                    </div>

                    {!inBook && BOSS && shows(BOSS) && (
                        <section
                            data-current-section={BOSS.id === resume?.id || undefined}
                            className='flex flex-col gap-2 pt-2'
                        >
                            <h2 className='flex items-center justify-between py-2 text-lg font-semibold'>
                                Nivel final
                                <DifficultyBadge label={BOSS.difficulty} tone={BOSS.tone} />
                            </h2>
                            <div className='mx-auto w-2/3'>
                                <LevelCard
                                    level={BOSS}
                                    completed={Boolean(progress.completed[BOSS.id])}
                                    stars={starsOf(progress, BOSS)}
                                    current={BOSS.id === resume?.id}
                                    hidden={!ids.has(BOSS.id)}
                                />
                            </div>
                        </section>
                    )}

                    {!inBook && remaining > 0 && <UnlockHint remaining={remaining} batch={batch} />}

                    <nav className='flex flex-col gap-2 pt-2'>
                        <HomeLink
                            to='/album'
                            icon={CatIcon}
                            title='Álbum de gatos'
                            description='Búscalos en el nivel diario'
                        />
                        <HomeLink
                            to='/book'
                            icon={BookOpenIcon}
                            title='El libro'
                            description='Prueba una muestra o cómpralo'
                        />
                        <HomeLink
                            to='/credits'
                            icon={HeartIcon}
                            title='Créditos'
                            description='Conoce a Pan, Haku y Krys'
                        />
                    </nav>

                    <ScrollButtons $scroller={$scroller} />

                    {resume && (
                        <div className='fixed inset-x-0 bottom-0 z-30 bg-linear-to-t from-background from-60% to-transparent px-4 pt-6 pb-[max(1rem,env(safe-area-inset-bottom))]'>
                            <Button
                                className='mx-auto flex h-14 w-full max-w-md text-xl'
                                render={<Link to='/level/$id' params={{ id: String(resume.id) }} />}
                                nativeButton={false}
                            >
                                <PlayIcon weight='fill' />
                                Jugar nivel {resume.number ?? resume.id}
                            </Button>
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
};
