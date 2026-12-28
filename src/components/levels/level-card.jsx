import { Link } from '@tanstack/react-router';
import { CheckIcon } from '@phosphor-icons/react';

import { LevelPreview } from '@/components/levels/level-preview';
import { cn } from '@/helpers/utils';

export const LevelCard = ({ level, completed, current, delay }) => (
    <Link
        to='/level/$id'
        params={{ id: String(level.id) }}
        data-block='LevelCard'
        aria-label={`Nivel ${level.id}, ${level.difficulty}${completed ? ', completado' : ''}`}
        className={cn(
            'chunky relative flex animate-rise flex-col gap-1 rounded-2xl bg-card p-2 outline-none focus-visible:ring-3 focus-visible:ring-ring',
            { 'ring-3 ring-brand': current },
        )}
        style={{ animationDelay: `${delay}ms` }}
    >
        <LevelPreview level={level} />
        <span className='flex flex-col items-center leading-tight'>
            <span className='font-heading text-lg font-semibold'>{level.id}</span>
            <span className='text-xs text-muted-foreground'>{level.difficulty}</span>
        </span>
        {completed && (
            <span className='absolute -top-2 -right-2 flex size-7 rotate-12 animate-pop-in items-center justify-center rounded-full border-3 border-card bg-success text-success-foreground [&>svg]:size-4'>
                <CheckIcon weight='bold' />
            </span>
        )}
    </Link>
);
