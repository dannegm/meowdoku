import { Link } from '@tanstack/react-router';
import { CheckIcon } from '@phosphor-icons/react';

import { LevelPreview } from '@/components/levels/level-preview';
import { cn } from '@/helpers/utils';

export const LevelCard = ({ level, completed }) => (
    <Link
        to='/level/$id'
        params={{ id: String(level.id) }}
        data-block='LevelCard'
        aria-label={`Nivel ${level.id}, ${level.difficulty}${completed ? ', completado' : ''}`}
        className={cn(
            'relative flex flex-col gap-1.5 rounded-2xl border bg-card p-2 outline-none focus-visible:ring-3 focus-visible:ring-ring active:scale-95',
            { 'border-success': completed },
        )}
    >
        <LevelPreview level={level} />
        <div className='flex flex-col'>
            <span className='font-heading text-sm font-bold'>Nivel {level.id}</span>
            <span className='text-xs text-muted-foreground'>{level.difficulty}</span>
        </div>
        {completed && (
            <span className='absolute -top-1.5 -right-1.5 flex size-6 items-center justify-center rounded-full bg-success text-background [&>svg]:size-4'>
                <CheckIcon weight='bold' />
            </span>
        )}
    </Link>
);
