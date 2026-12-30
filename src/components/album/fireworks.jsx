import { useState } from 'react';

const COLORS = ['#ffac5f', '#ff6f91', '#8bfcc7', '#b691f5', '#5fd0ff', '#ffe600'];
const BURSTS = [
    { x: 50, y: 30, delay: 0 },
    { x: 20, y: 22, delay: 0.3 },
    { x: 80, y: 24, delay: 0.55 },
    { x: 28, y: 70, delay: 0.8 },
    { x: 74, y: 68, delay: 1.05 },
];
const SPARKS = 28;

const createSparks = () =>
    BURSTS.flatMap((burst, b) =>
        Array.from({ length: SPARKS }, (_, i) => {
            const angle = (i / SPARKS) * Math.PI * 2;
            const reach = 6 + Math.random() * 3;

            return {
                id: `${b}-${i}`,
                style: {
                    left: `${burst.x}%`,
                    top: `${burst.y}%`,
                    animationDelay: `${burst.delay}s`,
                    '--color': COLORS[(b + (i % 2)) % COLORS.length],
                    '--x': `${Math.cos(angle) * reach}rem`,
                    '--y': `${Math.sin(angle) * reach}rem`,
                    '--spin': '0deg',
                },
            };
        }),
    );

// Round sparks flying out in even rings, unlike the tumbling confetti of a solved level.
export const Fireworks = () => {
    const [sparks] = useState(createSparks);

    return (
        <div aria-hidden='true' className='pointer-events-none absolute inset-0 overflow-hidden'>
            {sparks.map(spark => (
                <span
                    key={spark.id}
                    className='absolute size-2 animate-burst rounded-full bg-(--color)'
                    style={spark.style}
                />
            ))}
        </div>
    );
};
