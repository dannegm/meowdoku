import { Link } from '@tanstack/react-router';
import { CheckIcon } from '@phosphor-icons/react';

import { LevelPreview } from '@/components/levels/level-preview';
import { Stars } from '@/components/stars';
import { cn } from '@/helpers/utils';

export const LevelCard = ({ level, completed, stars, current, delay, hidden }) => (
    <Link
        to='/level/$id'
        params={{ id: String(level.id) }}
        data-block='LevelCard'
        aria-label={`Nivel ${level.number ?? level.id}, ${level.difficulty}${completed ? ', completado' : ''}`}
        className={cn(
            'relative flex animate-rise flex-col gap-1 rounded-xl p-1.5 transition-[scale] outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-95',
            { 'bg-card': current, 'ring-2 ring-tier-expert': hidden },
        )}
        style={{ animationDelay: `${delay}ms` }}
    >
        <LevelPreview level={level} />
        <span className='flex items-center justify-between px-1'>
            <span className='font-heading text-lg leading-tight font-semibold'>
                {level.number ?? level.id}
            </span>
            <Stars value={stars} />
        </span>
        {completed && (
            <span className='absolute top-0 right-0 flex size-6 animate-pop-in items-center justify-center rounded-full bg-success text-success-foreground [&>svg]:size-4'>
                <CheckIcon weight='bold' />
            </span>
        )}
    </Link>
);
