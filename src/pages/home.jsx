import { Link, useNavigate } from '@tanstack/react-router';
import { GearSixIcon, PawPrintIcon, PlayIcon, ShuffleIcon, StarIcon } from '@phosphor-icons/react';

import { DailyCard } from '@/components/levels/daily-card';
import { LevelCard } from '@/components/levels/level-card';
import { LogoCat } from '@/components/layout/logo-cat';
import { ThemeToggle } from '@/components/layout/theme-toggle';
import { defaultSettings } from '@/constants/default-settings';
import { useSettings } from '@/hooks/use-settings';
import { LEVELS, LEVEL_GROUPS, randomLevelId } from '@/helpers/levels';
import { starsOf } from '@/helpers/stars';
import { cn } from '@/helpers/utils';
import { Button } from '@/ui/button';

// The last level played if still unsolved; otherwise the first unsolved one.
const nextLevel = ({ completed, lastLevelId }) => {
    if (lastLevelId && !completed[lastLevelId]) return LEVELS.find(item => item.id === lastLevelId);
    return LEVELS.find(item => !completed[item.id]);
};

export const HomePage = () => {
    const navigate = useNavigate();
    const [progress] = useSettings('progressV2', defaultSettings.progressV2);
    const done = Object.keys(progress.completed).length;
    const resume = nextLevel(progress);
    const stars = LEVELS.reduce((total, level) => total + starsOf(progress, level), 0);

    // Picked on tap, so every visit is a new draw.
    const playRandom = () =>
        navigate({
            to: '/level/$id',
            params: { id: String(randomLevelId()) },
            search: { random: true },
        });

    return (
        <main className='mx-auto flex max-w-lg flex-col gap-4 px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-32'>
            <header className='flex items-center gap-2'>
                <LogoCat />
                <h1 className='flex-1 text-3xl font-semibold'>meowdoku</h1>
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
                        {done} de {LEVELS.length} resueltos
                    </span>
                    <span className='flex items-center gap-1'>
                        <StarIcon weight='fill' className='size-4 text-brand' />
                        {stars} de {LEVELS.length * 3}
                    </span>
                </p>

                <span className='h-1.5 shrink-0 overflow-hidden rounded-full bg-muted'>
                    <span
                        className='block h-full w-(--done) rounded-full bg-success transition-[width] duration-500'
                        style={{ '--done': `${(done / LEVELS.length) * 100}%` }}
                    />
                </span>
            </div>

            <p className='text-sm text-muted-foreground'>
                Un gato por fila, columna y color, sin tocarse. Toca para marcar y da doble toque
                para poner un gato.
            </p>

            <DailyCard done={progress.daily?.done} />

            <Button variant='secondary' onClick={playRandom}>
                <ShuffleIcon weight='bold' />
                Nivel al azar
            </Button>

            {LEVEL_GROUPS.map(group => (
                <section key={group.size} className='flex flex-col gap-1 pt-2'>
                    {/* The negative margin cancels the safe-area padding until the header sticks. */}
                    <h2 className='sticky top-0 z-20 -mx-4 -mt-[env(safe-area-inset-top)] flex items-baseline justify-between bg-background px-4 pt-[calc(env(safe-area-inset-top)+0.5rem)] pb-2 text-lg font-semibold'>
                        {group.size} × {group.size}
                        <span className={cn('font-sans text-sm font-semibold', group.tone)}>
                            {group.difficulty}
                        </span>
                    </h2>
                    <div className='grid grid-cols-3 gap-2'>
                        {group.levels.map((level, index) => (
                            <LevelCard
                                key={level.id}
                                level={level}
                                completed={Boolean(progress.completed[level.id])}
                                stars={starsOf(progress, level)}
                                current={level.id === resume?.id}
                                delay={index * 40}
                            />
                        ))}
                    </div>
                </section>
            ))}

            {resume && (
                <div className='fixed inset-x-0 bottom-0 z-30 bg-linear-to-t from-background from-60% to-transparent px-4 pt-6 pb-[max(1rem,env(safe-area-inset-bottom))]'>
                    <Button
                        className='mx-auto flex h-14 w-full max-w-md text-xl'
                        render={<Link to='/level/$id' params={{ id: String(resume.id) }} />}
                        nativeButton={false}
                    >
                        <PlayIcon weight='fill' />
                        Jugar nivel {resume.id}
                    </Button>
                </div>
            )}
        </main>
    );
};
