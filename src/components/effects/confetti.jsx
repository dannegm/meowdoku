import { useState } from 'react';

import { REGIONS, regionColor } from '@/constants/regions';

// Where (in % of the screen) and when (in seconds) each explosion goes off.
const BURSTS = [
    { x: 50, y: 40, delay: 0 },
    { x: 22, y: 26, delay: 0.45 },
    { x: 78, y: 30, delay: 0.9 },
    { x: 30, y: 66, delay: 1.35 },
    { x: 72, y: 62, delay: 1.8 },
];
const PIECES = 24;
const DURATION = 2.25;

const createPieces = () =>
    BURSTS.flatMap((burst, b) =>
        Array.from({ length: PIECES }, (_, i) => {
            const angle = ((i + Math.random()) / PIECES) * Math.PI * 2;
            const reach = 4 + Math.random() * 7;

            return {
                id: `${b}-${i}`,
                style: {
                    left: `${burst.x}%`,
                    top: `${burst.y}%`,
                    animationDelay: `${burst.delay}s`,
                    animationDuration: `${DURATION}s`,
                    '--color': regionColor((b + i) % (REGIONS.length - 2)),
                    '--x': `${Math.cos(angle) * reach}rem`,
                    '--y': `${Math.sin(angle) * reach}rem`,
                    '--spin': `${Math.random() * 1080 - 540}deg`,
                },
            };
        }),
    );

// Keeps exploding for as long as it stays mounted.
export const Confetti = () => {
    const [pieces] = useState(createPieces);

    return (
        <div aria-hidden='true' className='pointer-events-none fixed inset-0 z-50 overflow-hidden'>
            {pieces.map(piece => (
                <span
                    key={piece.id}
                    className='absolute h-3 w-2 animate-burst rounded-sm bg-(--color)'
                    style={piece.style}
                />
            ))}
        </div>
    );
};
