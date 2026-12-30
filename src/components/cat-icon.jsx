import { CATS } from '@/constants/cats';
import { cn } from '@/helpers/utils';

const INK = '#4a2440';
const LIGHT = '#fff5e6';

const paint = ({ l, c, h }) => `oklch(${l} ${c} ${h})`;

const PATCHES = {
    left: 'M9 55C10 36 24 25 42 22c4 14-3 24-13 29S14 56 9 55Z',
    right: 'M91 55C90 36 76 25 58 22c-4 14 3 24 13 29s15 5 20 4Z',
    blaze: 'M50 23c4 14 6 27 15 37 11 4 17 11 15 18-8 9-18 13-30 13s-22-4-30-13c-2-7 4-14 15-18 9-10 11-23 15-37Z',
    mask: 'M50 38c8 9 27 16 27 32 0 13-13 20-27 20S23 83 23 70c0-16 19-23 27-32Z',
    chin: 'M22 80c10-4 20-5 30-1-2 7-5 11-8 12-9-1-17-5-22-11Z',
    cap: 'M11 46c6-16 22-25 39-25s33 9 39 25c-12-6-20-4-26 3-7-8-19-8-26 0-6-7-14-9-26-3Z',
    face: 'M50 40c3 11 10 19 22 24 9 3 16 5 19 9-7 13-23 19-41 19S16 86 9 73c3-4 10-6 19-9 12-5 19-13 22-24Z',
    forehead: 'M42 23c5-2 11-2 16 0-1 8-4 15-8 15s-7-7-8-15Z',
    mottle: 'M19 40c6-7 15-8 17-2s-6 8-9 13-12-4-8-11ZM59 26c8-1 16 4 13 9s-9 0-13 3-6-10 0-12ZM75 61c7-3 13 1 11 7s-8 4-12 7-5-11 1-14ZM13 65c6-1 12 5 8 9s-10 0-11-3 0-6 3-6Z',
};

// Dark faces need light lines on them.
const isDarkAt = (cat, patch) => {
    const found = cat.patches?.find(([name]) => name === patch);
    return (found?.[1] ?? cat.fur).l < 0.5;
};

const eyesFor = (cat, mood) => {
    const line = isDarkAt(cat, 'mask') ? LIGHT : INK;

    if (mood === 'happy') {
        return (
            <g fill='none' stroke={line} strokeWidth='5' strokeLinecap='round'>
                <path d='M25 59q8-12 16 0' />
                <path d='M59 59q8-12 16 0' />
            </g>
        );
    }
    if (mood === 'upset') {
        return (
            <g
                fill='none'
                stroke={line}
                strokeWidth='5'
                strokeLinecap='round'
                strokeLinejoin='round'
            >
                <path d='M26 50l13 7-13 7' />
                <path d='M74 50l-13 7 13 7' />
            </g>
        );
    }
    return (
        <g className='origin-[50px_56px] animate-blink'>
            {[33, 67].map(x => {
                // `iris2` gives the right eye its own color.
                const iris = (x > 50 && cat.iris2) || cat.iris;

                return (
                    <g key={x}>
                        <ellipse cx={x} cy='56' rx='8' ry='9.5' fill={iris ? paint(iris) : INK} />
                        {iris && <ellipse cx={x} cy='56.5' rx='4.5' ry='7' fill={INK} />}
                        <circle cx={x + 2.5} cy='52.5' r='3' fill='#fff' />
                        <circle cx={x - 2} cy='60' r='1.6' fill='#fff' />
                    </g>
                );
            })}
        </g>
    );
};

const DEFAULT_CAT = CATS.find(cat => cat.id === 'blanco');

export const CatIcon = ({ cat = DEFAULT_CAT, mood = 'open', className, ...props }) => {
    const fur = paint(cat.fur);
    // A blaze or a white face is its own light muzzle; otherwise the mouth sits on the cat's muzzle
    // color, the mask or the fur.
    const ownMuzzle = cat.patches?.some(([name]) => name === 'blaze' || name === 'face');
    const darkMouth = !ownMuzzle && !cat.muzzle && isDarkAt(cat, 'mask');

    return (
        <svg
            viewBox='0 0 100 100'
            aria-hidden='true'
            className={cn('overflow-visible', className)}
            {...props}
        >
            <g
                fill={cat.ears ? paint(cat.ears) : fur}
                stroke={INK}
                strokeWidth='4.5'
                strokeLinejoin='round'
            >
                <path d='M12 50 13 15q1-9 9-5l27 17Z' />
                <path d='M88 50 87 15q-1-9-9-5L51 27Z' />
            </g>
            <g fill='#ff8fb1'>
                <path d='M19 35 20 19l15 10Z' />
                <path d='M81 35 80 19 65 29Z' />
            </g>
            <path
                d='M50 21c27 0 43 17 43 37 0 23-19 34-43 34S7 81 7 58c0-20 16-37 43-37Z'
                fill={fur}
                stroke={INK}
                strokeWidth='4.5'
            />
            {cat.patches?.map(([name, color]) => (
                <path key={name} d={PATCHES[name]} fill={paint(color)} />
            ))}
            {cat.stripes && (
                <g stroke={paint(cat.stripes)} strokeWidth='5' strokeLinecap='round'>
                    <path d='M50 27v11M37 29l3 8M63 29l-3 8' />
                </g>
            )}
            {cat.spots && (
                <g fill={paint(cat.spots)}>
                    <circle cx='50' cy='31' r='4' />
                    <circle cx='36' cy='37' r='3' />
                    <circle cx='64' cy='37' r='3' />
                    <circle cx='17' cy='58' r='3' />
                    <circle cx='83' cy='58' r='3' />
                </g>
            )}
            {!ownMuzzle && !darkMouth && (
                <ellipse
                    cx='50'
                    cy='75'
                    rx='21'
                    ry='13'
                    fill={cat.muzzle ? paint(cat.muzzle) : LIGHT}
                />
            )}
            <g fill='#ff6f91' opacity='0.55'>
                <ellipse cx='20' cy='70' rx='8' ry='5' />
                <ellipse cx='80' cy='70' rx='8' ry='5' />
            </g>
            {eyesFor(cat, mood)}
            <path d='M45 68.5q5-3 10 0-1 5-5 6-4-1-5-6Z' fill='#e8557f' />
            <path
                d='M50 74v3c-1 5-8 5-10 1m10-1c1 5 8 5 10 1'
                fill='none'
                stroke={darkMouth ? LIGHT : INK}
                strokeWidth='3'
                strokeLinecap='round'
            />
            <g stroke={INK} strokeWidth='2.5' strokeLinecap='round'>
                <path d='M14 61 0 58M15 77 2 82M86 61l14-3M85 77l13 5' />
            </g>
        </svg>
    );
};
