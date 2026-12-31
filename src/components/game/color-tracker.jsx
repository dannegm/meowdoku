import { regionColor, regionInk } from '@/constants/regions';
import { regionName } from '@/helpers/palette';
import { playSound } from '@/helpers/sound';
import { cn } from '@/helpers/utils';

const SILHOUETTE =
    'M4 4.6c0-1.2 1.3-1.8 2.2-1.1L9.3 6a10.6 10.6 0 0 1 5.4 0l3.1-2.5c.9-.7 2.2-.1 2.2 1.1v8.6c0 4.3-3.6 7.3-8 7.3s-8-3-8-7.3Z';

// Fewer colors leave room for wider gaps, the same way the board spaces its cells.
const gapOf = total => `${Math.max(0.125, 0.5 - total * 0.025)}rem`;

// How long after the last tap the other tiles stay dark.
const DARK_MS = 350;
let lighten = null;

// Hops every tile of a color at once while the others darken, and they stay dark as long as cats
// keep being tapped. The hop goes through the Web Animations API so it doesn't fight the animation
// classes of the tiles; the darkening rides their filter transition.
const bounce = region => {
    playSound('whoosh');
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const cells = [...document.querySelectorAll('[data-block="Board"] [data-region]')];

    clearTimeout(lighten);
    lighten = setTimeout(() => cells.forEach(cell => (cell.style.filter = '')), DARK_MS);

    cells.forEach(cell => {
        const picked = cell.dataset.region === String(region);
        cell.style.filter = picked ? '' : 'brightness(0.55)';
        if (!picked || still) return;
        cell.animate(
            [{}, { transform: 'translateY(-30%) scale(1.12)', zIndex: 10, offset: 0.4 }, {}],
            { duration: 500, easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)' },
        );
    });
};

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
            style={{ '--gap': gapOf(found.length + pending.length) }}
        >
            {[...found, ...pending].map(region => {
                const done = found.includes(region);

                return (
                    <li
                        key={region}
                        aria-label={`Región ${regionName(region)}: ${done ? 'encontrada' : 'pendiente'}`}
                        className='aspect-square max-w-5.5 min-w-0 flex-1'
                    >
                        <button
                            type='button'
                            aria-label={`Resaltar la región ${regionName(region)}`}
                            className='-my-2 block w-full touch-manipulation rounded-lg py-2 outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-90'
                            onClick={() => bounce(region)}
                        >
                            <svg
                                viewBox='0 0 24 24'
                                aria-hidden='true'
                                strokeLinejoin='round'
                                className='aspect-square w-full'
                                style={{
                                    '--color': regionColor(region),
                                    '--ink': regionInk(region),
                                }}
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
                                    className={cn(
                                        'stroke-(--color) transition-[fill] duration-300',
                                        {
                                            'fill-(--color)': done,
                                            'fill-transparent': !done,
                                        },
                                    )}
                                />
                                {done && (
                                    <g className='animate-in fill-(--ink) fade-in-0'>
                                        <circle cx='9' cy='12.5' r='1.5' />
                                        <circle cx='15' cy='12.5' r='1.5' />
                                        <path d='M10.5 15.5h3L12 17.2Z' />
                                    </g>
                                )}
                            </svg>
                        </button>
                    </li>
                );
            })}
        </ul>
    );
};
