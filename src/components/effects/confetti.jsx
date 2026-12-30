import { useState } from 'react';

import { REGIONS, regionColor } from '@/constants/regions';

const PIECES = 26;
const GAP_S = 0.45;
export const PULSES = { min: 3, max: 6 };

const randomPulses = () => PULSES.min + Math.floor(Math.random() * (PULSES.max - PULSES.min + 1));

const between = (min, max) => min + Math.random() * (max - min);

const createPieces = pulses =>
    Array.from({ length: pulses }, (_, pulse) => {
        // Each pulse goes off somewhere else, in % of the screen; the first one in the middle.
        const x = pulse ? between(18, 82) : 50;
        const y = pulse ? between(18, 65) : 38;

        return Array.from({ length: PIECES }, (_, i) => {
            const angle = ((i + Math.random()) / PIECES) * Math.PI * 2;
            const reach = between(4, 11);

            return {
                id: `${pulse}-${i}`,
                style: {
                    left: `${x}%`,
                    top: `${y}%`,
                    animationDelay: `${pulse * GAP_S}s`,
                    animationDuration: `${between(1.8, 2.3)}s`,
                    '--color': regionColor((pulse + i) % (REGIONS.length - 2)),
                    '--x': `${Math.cos(angle) * reach}rem`,
                    '--y': `${Math.sin(angle) * reach}rem`,
                    '--spin': `${between(-540, 540)}deg`,
                    '--fall': `${between(5, 10)}rem`,
                },
            };
        });
    }).flat();

// A few explosions one after another, whose pieces tumble down. `pulses` forces how many.
export const Confetti = ({ pulses }) => {
    const [pieces] = useState(() => createPieces(pulses ?? randomPulses()));

    return (
        <div aria-hidden='true' className='pointer-events-none fixed inset-0 z-40 overflow-hidden'>
            {pieces.map(piece => (
                <span
                    key={piece.id}
                    className='absolute h-3 w-2 animate-firework rounded-sm bg-(--color)'
                    style={piece.style}
                />
            ))}
        </div>
    );
};
