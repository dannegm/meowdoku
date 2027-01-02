import { useEffect, useRef } from 'react';

const HOP = [
    { transform: 'none' },
    { transform: 'translateY(-26px) scale(1.08)', offset: 0.3 },
    { transform: 'none', offset: 0.55 },
    { transform: 'translateY(-12px)', offset: 0.75 },
    { transform: 'none' },
];
const SPIN = [{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }];
const FLIP = [
    { transform: 'none' },
    { transform: 'translateY(-28px) rotate(180deg)', offset: 0.5 },
    { transform: 'rotate(360deg)' },
];
const MOVES = [HOP, SPIN, FLIP];

const between = (min, max) => min + Math.random() * (max - min);

// From 3:00 to 3:30 am.
const isCatHour = (date = new Date()) => date.getHours() === 3 && date.getMinutes() < 30;

// The cat's hour: a playful cat can't keep still. Returns the ref of what jumps and spins.
export const useCatHour = ({ personality }) => {
    const $body = useRef(null);

    useEffect(() => {
        if (personality !== 'playful') return;
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        let timer = null;

        // Looks at the clock each time, so it starts and stops with the app open.
        const wait = () => {
            timer = setTimeout(
                () => {
                    if (isCatHour()) {
                        const move = MOVES[Math.floor(Math.random() * MOVES.length)];
                        $body.current?.animate(move, {
                            duration: between(500, 900),
                            easing: 'ease-in-out',
                        });
                    }
                    wait();
                },
                between(1000, 6000),
            );
        };
        wait();

        return () => clearTimeout(timer);
    }, [personality]);

    return $body;
};
