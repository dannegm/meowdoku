const INK = '#4a2440';

// Floats over the head, between the ears, on the 100x100 canvas of CatIcon.
export const AngelHalo = () => (
    <g fill='none'>
        <ellipse cx='50' cy='6' rx='23' ry='8' stroke={INK} strokeWidth='11' />
        <ellipse cx='50' cy='6' rx='23' ry='8' stroke='#ffd84d' strokeWidth='5.5' />
    </g>
);
