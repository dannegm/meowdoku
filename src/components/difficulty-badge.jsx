import { cn } from '@/helpers/utils';

// The tinted background comes from the difficulty's own color.
export const DifficultyBadge = ({ label, tone }) => (
    <span
        data-block='DifficultyBadge'
        className={cn(
            'inline-flex rounded-full bg-current/15 px-2.5 py-0.5 font-sans text-xs font-semibold',
            tone,
        )}
    >
        {label}
    </span>
);
