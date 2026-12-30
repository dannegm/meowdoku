import { useState } from 'react';

const COLORS = ['#ffac5f', '#ff6f91', '#8bfcc7', '#b691f5', '#5fd0ff', '#ffe600'];
const SPARKS = 30;
const GAP_S = 0.45;
export const PULSES = { min: 2, max: 5 };

const randomPulses = () => PULSES.min + Math.floor(Math.random() * (PULSES.max - PULSES.min + 1));

const createSparks = (pulses, reach) =>
    Array.from({ length: pulses }, (_, pulse) => {
        // Each pulse turns a little and changes size, so they don't retrace each other.
        const turn = Math.random() * Math.PI;
        const size = reach * (0.75 + Math.random() * 0.4);

        return Array.from({ length: SPARKS }, (_, i) => {
            const angle = turn + (i / SPARKS) * Math.PI * 2;
            const distance = size * (0.75 + Math.random() * 0.3);

            return {
                id: `${pulse}-${i}`,
                style: {
                    animationDelay: `${pulse * GAP_S}s`,
                    '--color': COLORS[(pulse + (i % 2)) % COLORS.length],
                    '--x': `${Math.cos(angle) * distance}rem`,
                    '--y': `${Math.sin(angle) * distance}rem`,
                },
            };
        });
    }).flat();

// Explodes from the center of its positioned parent, one pulse after another, and the sparks fall.
// Put what goes on top (the cat) after it, with `relative`. `reach` is the radius in rem.
export const Fireworks = ({ pulses, reach = 9 }) => {
    const [sparks] = useState(() => createSparks(pulses ?? randomPulses(), reach));

    return (
        <span aria-hidden='true' className='pointer-events-none absolute top-1/2 left-1/2 size-0'>
            {sparks.map(spark => (
                <span
                    key={spark.id}
                    className='absolute -top-1 -left-1 size-2 animate-firework rounded-full bg-(--color)'
                    style={spark.style}
                />
            ))}
        </span>
    );
};
