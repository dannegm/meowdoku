// Outlines where one region ends and the next begins, so the board reads without color.
// The svg overhangs by half a gap, which puts every grid line in the middle of a gap.
export const RegionBorders = ({ size, regions }) => {
    let path = '';
    regions.forEach((region, cell) => {
        const x = cell % size;
        const y = Math.floor(cell / size);
        if (x < size - 1 && regions[cell + 1] !== region) path += `M${x + 1} ${y}v1`;
        if (y < size - 1 && regions[cell + size] !== region) path += `M${x} ${y + 1}h1`;
    });

    return (
        <svg
            viewBox={`0 0 ${size} ${size}`}
            preserveAspectRatio='none'
            aria-hidden='true'
            className='pointer-events-none absolute -top-[calc(var(--gap)/2)] -left-[calc(var(--gap)/2)] size-[calc(100%+var(--gap))] overflow-visible text-foreground'
        >
            <path
                d={path}
                fill='none'
                stroke='currentColor'
                strokeWidth='3'
                strokeLinecap='round'
                vectorEffect='non-scaling-stroke'
            />
        </svg>
    );
};
