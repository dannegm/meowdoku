import { REGIONS, isDarkRegion, regionColor } from '@/constants/regions';
import { cn } from '@/helpers/utils';

const SILHOUETTE =
    'M4 4.6c0-1.2 1.3-1.8 2.2-1.1L9.3 6a10.6 10.6 0 0 1 5.4 0l3.1-2.5c.9-.7 2.2-.1 2.2 1.1v8.6c0 4.3-3.6 7.3-8 7.3s-8-3-8-7.3Z';

// Fewer colors leave room for bigger cats and wider gaps, the same way the board scales its cells.
const spacingOf = total => ({
    '--cat': `${Math.max(1.25, 1.75 - total * 0.033)}rem`,
    '--gap': `${Math.max(0.125, 0.5 - total * 0.025)}rem`,
});

// One cat per color region: outlined while missing, filled once found. Found ones go first, in
// the order they were found. Always a single row: the cats shrink instead of wrapping.
export const ColorTracker = ({ regions, found }) => {
    const pending = [...new Set(regions)]
        .filter(region => !found.includes(region))
        .sort((a, b) => a - b);

    return (
        <ul
            data-block='ColorTracker'
            className='flex justify-center gap-(--gap)'
            style={spacingOf(found.length + pending.length)}
        >
            {[...found, ...pending].map(region => {
                const done = found.includes(region);

                return (
                    <li
                        key={region}
                        aria-label={`Región ${REGIONS[region].name}: ${done ? 'encontrada' : 'pendiente'}`}
                        className='aspect-square max-w-(--cat) min-w-0 flex-1'
                    >
                        <svg
                            viewBox='0 0 24 24'
                            aria-hidden='true'
                            strokeLinejoin='round'
                            className='size-full'
                            style={{ '--color': regionColor(region) }}
                        >
                            {/* Keeps the pale colors visible on the light theme. */}
                            <path
                                d={SILHOUETTE}
                                fill='none'
                                strokeWidth='4.5'
                                className='stroke-foreground/40 dark:stroke-transparent'
                            />
                            <path
                                d={SILHOUETTE}
                                strokeWidth='2.75'
                                className={cn('stroke-(--color) transition-[fill] duration-300', {
                                    'fill-(--color)': done,
                                    'fill-transparent': !done,
                                })}
                            />
                            {done && (
                                <g
                                    className={cn('animate-in fill-board-ink fade-in-0', {
                                        'fill-white': isDarkRegion(region),
                                    })}
                                >
                                    <circle cx='9' cy='12.5' r='1.5' />
                                    <circle cx='15' cy='12.5' r='1.5' />
                                    <path d='M10.5 15.5h3L12 17.2Z' />
                                </g>
                            )}
                        </svg>
                    </li>
                );
            })}
        </ul>
    );
};
