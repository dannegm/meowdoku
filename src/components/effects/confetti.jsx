import { useState } from 'react';

import { REGIONS, regionColor } from '@/constants/regions';

const PIECES = 60;

const createPieces = () =>
    Array.from({ length: PIECES }, (_, id) => ({
        id,
        style: {
            left: `${Math.random() * 100}%`,
            animationDelay: `${Math.random() * 0.6}s`,
            '--color': regionColor(id % (REGIONS.length - 2)),
            '--drift': `${Math.random() * 12 - 6}rem`,
            '--spin': `${Math.random() * 1080 - 540}deg`,
        },
    }));

export const Confetti = () => {
    const [pieces] = useState(createPieces);

    return (
        <div aria-hidden='true' className='pointer-events-none fixed inset-0 z-50 overflow-hidden'>
            {pieces.map(piece => (
                <span
                    key={piece.id}
                    className='absolute top-0 h-3.5 w-2 animate-confetti rounded-sm bg-(--color) [animation-fill-mode:both]'
                    style={piece.style}
                />
            ))}
        </div>
    );
};
