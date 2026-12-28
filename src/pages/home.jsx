import { Link } from '@tanstack/react-router';
import { PlayIcon } from '@phosphor-icons/react';

import { CatIcon } from '@/components/cat-icon';
import { LevelCard } from '@/components/levels/level-card';
import { ThemeToggle } from '@/components/layout/theme-toggle';
import { defaultSettings } from '@/constants/default-settings';
import { useSettings } from '@/hooks/use-settings';
import { LEVELS, LEVEL_GROUPS } from '@/helpers/levels';
import { Button } from '@/ui/button';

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
        <main className='mx-auto flex max-w-lg flex-col gap-6 px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-10'>
            <header className='flex items-center gap-3'>
                <CatIcon className='size-10 text-brand' />
                <div className='flex-1'>
                    <h1 className='font-heading text-2xl font-bold'>meowdoku</h1>
                    <p className='text-sm text-muted-foreground'>
                        {done} de {LEVELS.length} niveles resueltos
                    </p>
                </div>
                <ThemeToggle />
            </header>

            <p className='text-sm text-muted-foreground'>
                Pon un gato en cada fila, columna y región de color, sin que se toquen ni en
                diagonal. Toca para marcar una X, arrastra para marcar varias y da doble toque para
                poner un gato.
            </p>

            {resume && (
                <Button
                    render={<Link to='/level/$id' params={{ id: String(resume.id) }} />}
                    nativeButton={false}
                >
                    <PlayIcon weight='fill' />
                    Jugar nivel {resume.id}
                </Button>
            )}

            {LEVEL_GROUPS.map(group => (
                <section key={group.size} className='flex flex-col gap-3'>
                    <h2 className='flex items-baseline justify-between font-heading font-bold'>
                        {group.size} × {group.size}
                        <span className='font-sans text-xs font-normal text-muted-foreground'>
                            {group.difficulty}
                        </span>
                    </h2>
                    <div className='grid grid-cols-3 gap-3'>
                        {group.levels.map(level => (
                            <LevelCard
                                key={level.id}
                                level={level}
                                completed={Boolean(progress.completed[level.id])}
                            />
                        ))}
                    </div>
                </section>
            ))}
        </main>
    );
};
