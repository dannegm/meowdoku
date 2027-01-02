import { PawPrintIcon } from '@phosphor-icons/react';

import { PlayCat } from '@/components/play-cat';
import { cn } from '@/helpers/utils';

const levelsText = count => (count === 1 ? '1 nivel' : `${count} niveles`);

// With a batch ahead there is one paw per solve: filled once done. No batch means only the final
// level is left.
export const UnlockHint = ({ remaining, batch }) => (
    <div data-block='UnlockHint' className='flex flex-col items-center gap-2 py-6 text-center'>
        <PlayCat className='size-16' />
        <p className='text-sm text-muted-foreground'>
            Resuelve {levelsText(remaining)} para desbloquear{' '}
            {batch ? `${levelsText(batch)} más` : 'el nivel final'}.
        </p>
        {batch > 0 && (
            <span aria-hidden='true' className='flex gap-2'>
                {[1, 2, 3].map(paw => (
                    <PawPrintIcon
                        key={paw}
                        weight='fill'
                        className={cn('size-5 text-muted', { 'text-brand': paw <= 3 - remaining })}
                    />
                ))}
            </span>
        )}
    </div>
);
