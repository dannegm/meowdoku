import { Link } from '@tanstack/react-router';
import { GearSixIcon, PawPrintIcon, PlayIcon, StarIcon } from '@phosphor-icons/react';

import { DailyCard } from '@/components/levels/daily-card';
import { LevelCard } from '@/components/levels/level-card';
import { LogoCat } from '@/components/layout/logo-cat';
import { ThemeToggle } from '@/components/layout/theme-toggle';
import { defaultSettings } from '@/constants/default-settings';
import { useSettings } from '@/hooks/use-settings';
import { LEVELS, LEVEL_GROUPS } from '@/helpers/levels';
import { starsOf } from '@/helpers/stars';
import { Button } from '@/ui/button';

// The last level played if still unsolved; otherwise the first unsolved one.
const nextLevel = ({ completed, lastLevelId }) => {
    if (lastLevelId && !completed[lastLevelId]) return LEVELS.find(item => item.id === lastLevelId);
    return LEVELS.find(item => !completed[item.id]);
};

export const HomePage = () => {
    const [progress] = useSettings('progressV2', defaultSettings.progressV2);
    const done = Object.keys(progress.completed).length;
    const resume = nextLevel(progress);
    const stars = LEVELS.reduce((total, level) => total + starsOf(progress, level), 0);

    return (
        <main className='mx-auto flex max-w-lg flex-col gap-4 px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-32'>
            <header className='flex items-center gap-2'>
                <LogoCat />
                <div className='flex-1'>
                    <h1 className='text-3xl font-semibold'>meowdoku</h1>
                    <p className='flex items-center gap-1 text-sm text-muted-foreground'>
                        <PawPrintIcon weight='fill' className='size-4 text-brand' />
                        {done} de {LEVELS.length} resueltos
                        <StarIcon weight='fill' className='ml-2 size-4 text-brand' />
                        {stars}
                    </p>
                </div>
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

            <span className='h-1.5 shrink-0 overflow-hidden rounded-full bg-muted'>
                <span
                    className='block h-full w-(--done) rounded-full bg-success transition-[width] duration-500'
                    style={{ '--done': `${(done / LEVELS.length) * 100}%` }}
                />
            </span>

            <p className='text-sm text-muted-foreground'>
                Un gato por fila, columna y color, sin tocarse. Toca para marcar y da doble toque
                para poner un gato.
            </p>

            <DailyCard done={progress.daily?.done} />

            {LEVEL_GROUPS.map(group => (
                <section key={group.size} className='flex flex-col gap-3 pt-4'>
                    <h2 className='flex items-baseline justify-between text-lg font-semibold'>
                        {group.size} × {group.size}
                        <span className='font-sans text-sm font-normal text-muted-foreground'>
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
