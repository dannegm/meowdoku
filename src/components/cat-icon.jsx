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
            {[33, 67].map(x => (
                <g key={x}>
                    <ellipse
                        cx={x}
                        cy='56'
                        rx='8'
                        ry='9.5'
                        fill={cat.iris ? paint(cat.iris) : INK}
                    />
                    {cat.iris && <ellipse cx={x} cy='56.5' rx='4.5' ry='7' fill={INK} />}
                    <circle cx={x + 2.5} cy='52.5' r='3' fill='#fff' />
                    <circle cx={x - 2} cy='60' r='1.6' fill='#fff' />
                </g>
            ))}
        </g>
    );
};

export const CatIcon = ({ cat = CATS[0], mood = 'open', className, ...props }) => {
    const fur = paint(cat.fur);
    // A blaze is its own light muzzle; otherwise the mouth sits on the mask or on the fur.
    const blaze = cat.patches?.some(([name]) => name === 'blaze');
    const darkMouth = !blaze && isDarkAt(cat, 'mask');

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
            {!blaze && !darkMouth && <ellipse cx='50' cy='75' rx='21' ry='13' fill={LIGHT} />}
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
