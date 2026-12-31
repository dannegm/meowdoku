const INK = '#4a2440';
const CONE = 'M50-18 70 26Q50 34 30 26Z';

// Sits between the ears, on the 100x100 canvas of CatIcon, and sticks out above it.
export const PartyHat = ({ color, tilt }) => (
    <g style={{ transform: `rotate(${tilt}deg)`, transformOrigin: '50px 26px' }}>
        <path d={CONE} fill={color} />
        <path d='M40.5 4 56-3M33 20l30-10' stroke='#fff5e6' strokeWidth='6' />
        <path d={CONE} fill='none' stroke={INK} strokeWidth='4' strokeLinejoin='round' />
        <circle cx='50' cy='-19' r='7' fill='#ffd84d' stroke={INK} strokeWidth='3.5' />
    </g>
);
