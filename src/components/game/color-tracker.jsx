import { CheckIcon } from '@phosphor-icons/react';

import { REGIONS, isDarkRegion, regionColor } from '@/constants/regions';
import { cn } from '@/helpers/utils';

// One silhouette per color region; it lights up once that region has its cat.
export const ColorTracker = ({ regions, found }) => (
    <ul data-block='ColorTracker' className='flex flex-wrap justify-center gap-1'>
        {[...new Set(regions)]
            .sort((a, b) => a - b)
            .map(region => {
                const done = found.has(region);

                return (
                    <li
                        key={region}
                        aria-label={`Región ${REGIONS[region].name}: ${done ? 'encontrada' : 'pendiente'}`}
                        className='relative flex size-6 items-center justify-center'
                    >
                        <svg
                            viewBox='0 0 24 24'
                            aria-hidden='true'
                            className={cn(
                                'size-full fill-(--color) transition-[opacity,scale] duration-300',
                                { 'scale-90 opacity-35': !done },
                            )}
                            style={{ '--color': regionColor(region) }}
                        >
                            <path d='M3 2.5 8.6 6.4a10 10 0 0 1 6.8 0L21 2.5v10.3c0 5-4 8.7-9 8.7s-9-3.7-9-8.7Z' />
                        </svg>
                        {done && (
                            <CheckIcon
                                weight='bold'
                                className={cn(
                                    'absolute top-2 size-3.5 animate-pop-in text-board-ink',
                                    {
                                        'text-white': isDarkRegion(region),
                                    },
                                )}
                            />
                        )}
                    </li>
                );
            })}
    </ul>
);
