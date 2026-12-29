import { regionColor } from '@/constants/regions';

// Rounded square of side 0.86 inside the unit cell at (x, y).
const tileAt = (x, y) =>
    `M${x + 0.25} ${y + 0.07}h.5q.18 0 .18.18v.5q0 .18-.18.18h-.5q-.18 0-.18-.18v-.5q0-.18.18-.18z`;

// One path per region keeps 100 miniatures light.
export const LevelPreview = ({ level }) => {
    const paths = {};
    level.regions.forEach((region, cell) => {
        const x = cell % level.size;
        const y = Math.floor(cell / level.size);
        paths[region] = `${paths[region] ?? ''}${tileAt(x, y)}`;
    });

    return (
        // The frame follows the corner tiles, which get smaller as the board grows.
        <span
            className='block rounded-[calc(0.25rem+1.4rem/var(--size))] bg-board p-1'
            style={{ '--size': level.size }}
        >
            <svg
                viewBox={`0 0 ${level.size} ${level.size}`}
                className='aspect-square w-full'
                aria-hidden='true'
            >
                {Object.entries(paths).map(([region, path]) => (
                    <path
                        key={region}
                        d={path}
                        className='fill-(--region-color)'
                        style={{ '--region-color': regionColor(Number(region)) }}
                    />
                ))}
            </svg>
        </span>
    );
};
