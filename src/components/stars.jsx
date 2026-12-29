import { StarIcon } from '@phosphor-icons/react';

import { cn } from '@/helpers/utils';

export const Stars = ({ value, className, starClassName }) => (
    <span role='img' aria-label={`${value} de 3 estrellas`} className={cn('flex', className)}>
        {[1, 2, 3].map(star => (
            <StarIcon
                key={star}
                weight='fill'
                className={cn('size-3 text-muted', starClassName, { 'text-brand': star <= value })}
            />
        ))}
    </span>
);
