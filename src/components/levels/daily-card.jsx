import { Link } from '@tanstack/react-router';
import { CheckCircleIcon, FireIcon, PlayIcon } from '@phosphor-icons/react';

import { DifficultyBadge } from '@/components/difficulty-badge';
import { LevelPreview } from '@/components/levels/level-preview';
import { Stars } from '@/components/stars';
import { dailyLevel, dateKey, streakOf } from '@/helpers/daily';

export const DailyCard = ({ done = {} }) => {
    const today = dateKey();
    const level = dailyLevel(today);
    const result = done[today];
    const streak = streakOf(done, today);

    return (
        <Link
            to='/daily'
            data-block='DailyCard'
            className='flex items-center gap-3 rounded-2xl bg-card p-3 transition-[scale] outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-95'
        >
            <span className='w-16 shrink-0'>
                <LevelPreview level={level} />
            </span>
            <span className='flex flex-1 flex-col'>
                <span className='font-heading text-lg font-semibold'>Nivel diario</span>
                <span className='flex items-center gap-2 text-sm text-muted-foreground'>
                    {level.size} × {level.size}
                    <DifficultyBadge label={level.difficulty} tone={level.tone} />
                </span>
                {streak > 0 && (
                    <span className='flex items-center gap-1 text-sm'>
                        <FireIcon weight='fill' className='size-4 text-brand' />
                        Racha de {streak} {streak === 1 ? 'día' : 'días'}
                    </span>
                )}
            </span>
            {result && (
                <span className='flex flex-col items-center gap-1 text-success'>
                    <CheckCircleIcon weight='fill' className='size-7' />
                    <Stars value={result.stars} />
                </span>
            )}
            {!result && <PlayIcon weight='fill' className='size-7 text-brand' />}
        </Link>
    );
};
