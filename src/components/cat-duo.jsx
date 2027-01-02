import { useEffect, useRef, useState } from 'react';

import { CatIcon } from '@/components/cat-icon';
import { CATS } from '@/constants/cats';
import { isHaku } from '@/helpers/duo';
import { charge, spend } from '@/helpers/love';
import { cn } from '@/helpers/utils';

const HAKU = CATS.find(isHaku);

// What the two are up to when they meet: the gesture of each one, or who is in love.
const SCENES = [
    { pan: 'glare' },
    { love: 'pan' },
    { love: 'haku' },
    { love: 'both' },
    { pan: 'sleep', haku: 'sleep' },
];

const HEART = 'M0 7C-10 0-9-8-4-8q3 0 4 3 1-3 4-3c5 0 6 8-4 15Z';
// Where the hearts rise from, around the one in love.
const HEARTS = {
    pan: [
        [-6, 26],
        [28, 8],
        [60, 24],
    ],
    haku: [
        [48, 34],
        [82, 26],
        [106, 52],
    ],
};

HEARTS.both = [...HEARTS.pan, ...HEARTS.haku];

// So the two are seen before Haku hops.
const LOVE_DELAY_MS = 700;

// Pan with a slightly smaller Haku in front, in the room of a single cat. A meal or a change of
// mood (stroked, upset, solved) interrupts the scene.
export const CatDuo = ({
    cat,
    mood = 'open',
    gesture,
    food,
    className,
    'data-cat': dataCat,
    ...props
}) => {
    const [drawn] = useState(() => SCENES[Math.floor(Math.random() * SCENES.length)]);
    const scene = mood === 'open' && !food ? drawn : {};
    const mutual = scene.love === 'both';
    // Serious next to Haku, Pan loses its love; at once, before a board can make use of it.
    const cross = scene.pan === 'glare';
    useEffect(() => {
        if (cross) spend(cat);
    }, [cross, cat]);
    // Both in love: Haku is charged with it.
    const $haku = useRef(null);
    useEffect(() => {
        if (!mutual) return;
        const timer = setTimeout(() => charge(HAKU, $haku.current), LOVE_DELAY_MS);
        return () => clearTimeout(timer);
    }, [mutual]);

    return (
        <svg
            viewBox='0 0 100 100'
            aria-hidden='true'
            data-cat={dataCat}
            className={cn('overflow-visible', className)}
        >
            <CatIcon
                cat={cat}
                mood={mood}
                gesture={scene.pan ?? gesture}
                food={food}
                smitten={scene.love === 'pan' || mutual}
                x='-9'
                y='7'
                width='76'
                height='76'
                {...props}
            />
            <CatIcon
                ref={$haku}
                cat={HAKU}
                mood={mood}
                gesture={scene.haku}
                smitten={scene.love === 'haku' || mutual}
                x='43'
                y='28'
                width='64'
                height='64'
            />
            {HEARTS[scene.love]?.map(([x, y], index) => (
                <g key={x} transform={`translate(${x} ${y})`}>
                    <path
                        d={HEART}
                        fill='#ff6f91'
                        className='animate-heart'
                        style={{ animationDelay: `${index * 0.7}s` }}
                    />
                </g>
            ))}
        </svg>
    );
};
