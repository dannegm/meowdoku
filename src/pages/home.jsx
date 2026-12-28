import { Link } from '@tanstack/react-router';
import { PawPrintIcon, PlayIcon } from '@phosphor-icons/react';

import { CatIcon } from '@/components/cat-icon';
import { LevelCard } from '@/components/levels/level-card';
import { SizeNav } from '@/components/levels/size-nav';
import { ThemeToggle } from '@/components/layout/theme-toggle';
import { defaultSettings } from '@/constants/default-settings';
import { useSettings } from '@/hooks/use-settings';
import { LEVELS, LEVEL_GROUPS } from '@/helpers/levels';
import { Button } from '@/ui/button';

const RULES = ['1 gato por fila', '1 por columna', '1 por color', 'Sin tocarse'];
const GESTURES =
    'Toca para marcar, arrastra para marcar varias y da doble toque para poner un gato.';

// The last level played if still unsolved; otherwise the first unsolved one.
const nextLevel = ({ completed, lastLevelId }) => {
    if (lastLevelId && !completed[lastLevelId]) return LEVELS.find(item => item.id === lastLevelId);
    return LEVELS.find(item => !completed[item.id]);
};

export const HomePage = () => {
    const [progress] = useSettings('progress', defaultSettings.progress);
    const done = Object.keys(progress.completed).length;
    const resume = nextLevel(progress);

    return (
        <main className='mx-auto flex max-w-lg flex-col gap-4 px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-32'>
            <header className='flex items-center gap-3'>
                <CatIcon className='size-20 shrink-0 animate-float' />
                <div className='flex-1'>
                    <h1 className='text-4xl font-bold text-brand drop-shadow-[0_0.2rem_0_var(--brand-edge)]'>
                        meowdoku
                    </h1>
                    <p className='flex items-center gap-1 text-sm text-muted-foreground'>
                        <PawPrintIcon weight='fill' className='size-4 text-brand' />
                        {done} de {LEVELS.length} resueltos
                    </p>
                </div>
                <ThemeToggle />
            </header>

            <span className='h-3 shrink-0 overflow-hidden rounded-full bg-board'>
                <span
                    className='block h-full w-(--done) rounded-full bg-success transition-[width] duration-500'
                    style={{ '--done': `${(done / LEVELS.length) * 100}%` }}
                />
            </span>

            <ul className='grid grid-cols-2 gap-2 text-center text-sm'>
                {RULES.map(rule => (
                    <li key={rule} className='rounded-xl bg-card px-2 py-1.5'>
                        {rule}
                    </li>
                ))}
            </ul>
            <p className='text-center text-sm text-muted-foreground'>{GESTURES}</p>

            <SizeNav />

            {LEVEL_GROUPS.map(group => (
                <section
                    key={group.size}
                    id={`size-${group.size}`}
                    className='flex scroll-mt-20 flex-col gap-4'
                >
                    <h2 className='flex items-center gap-3 text-xl font-semibold'>
                        {group.size} × {group.size}
                        <span className='h-1 flex-1 rounded-full bg-border' />
                        <span className='rounded-full bg-muted px-3 py-0.5 text-sm font-medium'>
                            {group.difficulty}
                        </span>
                    </h2>
                    <div className='grid grid-cols-3 gap-x-3 gap-y-4'>
                        {group.levels.map((level, index) => (
                            <LevelCard
                                key={level.id}
                                level={level}
                                completed={Boolean(progress.completed[level.id])}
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
                        className='mx-auto flex h-16 w-full max-w-md text-2xl'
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
