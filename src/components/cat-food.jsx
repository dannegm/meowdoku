import { useId } from 'react';

const INK = '#4a2440';
export const FOODS = ['taco', 'donut', 'concha'];
export const BITES = 3;

// Where each bite leaves its mark; the last one takes what is left.
const MARKS = [
    { cx: 72, cy: 76, r: 12 },
    { cx: 29, cy: 77, r: 13 },
];

const SHAPES = {
    taco: (
        <>
            <path d='M28 94a7 7 0 0 1 3-11 7 7 0 0 1 9-8 8 8 0 0 1 13-2 8 8 0 0 1 12 4 7 7 0 0 1 7 9 6 6 0 0 1 0 8Z' fill='#57b84a' />
            <path d='M33 92a17 15 0 0 1 34 0Z' fill='#9a5b3a' />
            <path d='M25 96a25 19 0 0 1 50 0Z' fill='#ffc93c' stroke={INK} strokeWidth='3' strokeLinejoin='round' />
        </>
    ),
    donut: (
        <>
            <circle cx='50' cy='85' r='19' fill='#d99a55' stroke={INK} strokeWidth='3' />
            <circle cx='50' cy='84' r='14' fill='#ff8fc0' />
            <path d='M41 77l3 3M58 76l-1 4M62 87l-4 1M39 88l4-1' stroke='#fff5e6' strokeWidth='2.5' strokeLinecap='round' />
            <circle cx='50' cy='85' r='5' fill='#7a4a2b' stroke={INK} strokeWidth='2' />
        </>
    ),
    concha: (
        <>
            <path d='M27 94c0-30 46-30 46 0q-23 7-46 0Z' fill='#d99a55' stroke={INK} strokeWidth='3' strokeLinejoin='round' />
            <path d='M32 89c1-23 35-23 36 0q-18 4-36 0Z' fill='#ffe3b0' />
            <path d='M50 73v18M41 76q-3 7-2 14M59 76q3 7 2 14' fill='none' stroke='#d99a55' strokeWidth='2.5' strokeLinecap='round' />
        </>
    ),
};

// A snack in front of the mouth of a CatIcon, smaller with each bite.
export const CatFood = ({ food, bites }) => {
    const id = useId();
    if (bites >= BITES) return null;

    return (
        <g className='animate-pop-in' style={{ transformOrigin: '50px 86px' }}>
            <mask id={id} maskUnits='userSpaceOnUse' x='0' y='50' width='100' height='60'>
                <rect x='0' y='50' width='100' height='60' fill='white' />
                {MARKS.slice(0, bites).map(mark => (
                    <circle key={mark.cx} {...mark} fill='black' />
                ))}
            </mask>
            <g mask={`url(#${id})`}>{SHAPES[food]}</g>
        </g>
    );
};
