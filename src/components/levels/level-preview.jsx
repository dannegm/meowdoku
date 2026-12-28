import { regionColor } from '@/constants/regions';

// One path per region keeps 100 miniatures light.
export const LevelPreview = ({ level }) => {
    const paths = {};
    level.regions.forEach((region, cell) => {
        const x = cell % level.size;
        const y = Math.floor(cell / level.size);
        paths[region] = `${paths[region] ?? ''}M${x} ${y}h1v1h-1z`;
    });

    return (
        <svg
            viewBox={`0 0 ${level.size} ${level.size}`}
            className='aspect-square w-full rounded-lg'
            shapeRendering='crispEdges'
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
    );
};
