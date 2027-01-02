import { useEffect, useId, useRef, useState } from 'react';

import { AngelHalo } from '@/components/angel-halo';
import { BITES, CatFood } from '@/components/cat-food';
import { CatBox } from '@/components/cat-box';
import { MeerkatToy } from '@/components/meerkat-toy';
import { PartyHat } from '@/components/party-hat';
import { CATS } from '@/constants/cats';
import { charge } from '@/helpers/love';
import { hatFor, isAngel } from '@/helpers/party';
import { useCatHour } from '@/hooks/use-cat-hour';
import { useSettings } from '@/hooks/use-settings';
import { isAsleep, isNight } from '@/helpers/sleep';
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

const HEAD = 'M50 21c27 0 43 17 43 37 0 23-19 34-43 34S7 81 7 58c0-20 16-37 43-37Z';
// Long fur: locks on the cheeks, and around the muzzle.
const FLUFFY_HEAD =
    'M50 21c18 0 32 8 39 22q3 5 11 5-5 3-7 7 4 6 10 7-6 2-9 5 2 6 6 10-7 0-13-1C78 87 65 92 50 92S22 87 13 76q-6 1-13 1 4-4 6-10-3-3-9-5 6-1 10-7-2-4-7-7 8 0 11-5C18 29 32 21 50 21Z';
const FLUFFY_MUZZLE =
    'M71.0 75.0Q70.1 77.1 72.6 80.0Q69.2 79.2 68.2 81.5Q65.7 83.0 66.0 86.7Q63.2 84.6 60.5 86.3Q57.1 86.8 54.7 90.7Q53.7 87.4 50.0 88.0Q46.6 87.4 41.4 89.9Q43.2 86.9 39.5 86.3Q37.0 84.7 31.4 84.8Q34.5 83.2 31.8 81.5Q30.9 79.4 26.5 77.7Q30.0 77.3 29.0 75.0Q29.9 72.9 27.4 70.0Q30.8 70.8 31.8 68.5Q34.3 67.0 34.0 63.3Q36.8 65.4 39.5 63.7Q42.9 63.2 45.3 59.3Q46.3 62.6 50.0 62.0Q53.4 62.6 58.6 60.1Q56.8 63.1 60.5 63.7Q63.0 65.3 68.6 65.2Q65.5 66.8 68.2 68.5Q69.1 70.6 73.5 72.3Q70.0 72.7 71.0 75.0Z';
// Patches that reach the edge go past it here, to be cut by the fluffy head and take its shape.
// A new patch that touches the edge of the head needs its wider version too.
const FLUFFY_PATCHES = {
    cap: 'M11 46-8 50C-4 18 22 6 50 6s54 12 58 44l-19-4c-12-6-20-4-26 3-7-8-19-8-26 0-6-7-14-9-26-3Z',
    face: 'M50 40c3 11 10 19 22 24 9 3 16 5 19 9l18 2C100 98 74 108 50 108S0 98-9 75l18-2c3-4 10-6 19-9 12-5 19-13 22-24Z',
    left: 'M-12 55C-8 30 18 12 42 22c4 14-3 24-13 29S14 56-12 55Z',
    right: 'M112 55C108 30 82 12 58 22c-4 14 3 24 13 29s15 5 41 4Z',
    mottle: 'M19 40c6-7 15-8 17-2s-6 8-9 13-12-4-8-11ZM59 26c8-1 16 4 13 9s-9 0-13 3-6-10 0-12ZM73 60c8-8 24-6 32 2s-14 12-22 10-16-6-10-12ZM13 65c6-1 12 5 8 9s-18 4-27 1 4-11 19-10Z',
};

// Dark faces need light lines on them.
const isDarkAt = (cat, patch) => {
    const found = cat.patches?.find(([name]) => name === patch);
    return (found?.[1] ?? cat.fur).l < 0.5;
};

// Which eyes each gesture closes, and how.
const SHUT = { sleep: 'both', yawn: 'both', inhale: 'both', wink: 'right' };
const LOOK = { 'look-left': -3, 'look-right': 3, 'turn-left': -3, 'turn-right': 3 };
// The head leans, or the face slides to one side as if turning.
const TILT = { 'tilt-left': -10, 'tilt-right': 10, sleep: 7 };
const TURN = { 'turn-left': -6, 'turn-right': 6 };

// The head goes back to take air and then jolts forward.
const SNEEZE = {
    inhale: 'translateY(-5px) rotate(-7deg)',
    achoo: 'translateY(7px) rotate(5deg) scale(1.08)',
};

// Fur on end: points around the head, in and out.
const SPIKES = `M${Array.from({ length: 36 }, (_, step) => {
    const angle = (step / 36) * 2 * Math.PI;
    const reach = step % 2 ? 1.16 : 0.98;
    return `${50 + 43 * reach * Math.cos(angle)} ${57 + 35 * reach * Math.sin(angle)}`;
}).join('L')}Z`;

const AWAKE_MS = 3000;
// How long Haku is left without its toy, surprised at first and then sad.
const SURPRISE_MS = 1500;
const STOLEN_MS = 4500;
// A finger that moved further than this was stroking, not taking.
const TAP_PX = 8;
const GLARE_ODDS = 0.3;
const TOY_ODDS = 0.15;

const EAR = 'M12 50 13 15q1-9 9-5l27 17Z';

const eyesFor = (cat, mood, gesture, blink, slit) => {
    const line = isDarkAt(cat, 'mask') ? LIGHT : INK;
    if (gesture === 'purr') mood = 'happy';
    if (gesture === 'inhale') mood = 'open';
    if (gesture === 'achoo') mood = 'upset';
    const serious = gesture === 'glare';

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
        <g
            className='transition-transform duration-300'
            style={{ transform: `translateX(${LOOK[gesture] ?? 0}px)` }}
        >
            <g className='origin-[50px_56px] animate-blink' style={blink}>
                {[33, 67].map(x => {
                    // `iris2` gives the right eye its own color.
                    const iris = (x > 50 && cat.iris2) || cat.iris;

                    if (SHUT[gesture] === 'both' || (SHUT[gesture] === 'right' && x > 50)) {
                        return (
                            <path
                                key={x}
                                d={`M${x - 8} 57q8 7 16 0`}
                                fill='none'
                                stroke={line}
                                strokeWidth='4.5'
                                strokeLinecap='round'
                            />
                        );
                    }

                    const eye = (
                        <>
                            <ellipse
                                cx={x}
                                cy='56'
                                rx='8'
                                ry='9.5'
                                fill={iris ? paint(iris) : INK}
                            />
                            {iris && (
                                <ellipse
                                    cx={x}
                                    cy='56.5'
                                    rx={slit ? 1.6 : 4.5}
                                    ry={slit ? 8 : 7}
                                    fill={INK}
                                />
                            )}
                            <circle cx={x + 2.5} cy={serious ? 58 : 53.5} r='2.5' fill='#fff' />
                            <circle cx={x - 2} cy={serious ? 62 : 60} r='1.6' fill='#fff' />
                        </>
                    );

                    if (!serious) return <g key={x}>{eye}</g>;

                    // Level lids, as in the book: the eye is cropped, under a flat line.
                    return (
                        <g key={x}>
                            <svg x='0' y='51' width='100' height='20' viewBox='0 51 100 20'>
                                {eye}
                            </svg>
                            <path
                                d={`M${x - 9} 51h18`}
                                stroke={line}
                                strokeWidth='3.5'
                                strokeLinecap='round'
                            />
                        </g>
                    );
                })}
            </g>
        </g>
    );
};

const DEFAULT_CAT = CATS.find(cat => cat.id === 'blanco');

export const CatIcon = ({
    cat = DEFAULT_CAT,
    mood = 'open',
    gesture,
    bristled,
    boxed,
    smitten,
    food,
    bites = 0,
    sneeze,
    className,
    ...props
}) => {
    // Every cat blinks at its own pace, so a group of them never does it together.
    const [blink] = useState(() => ({
        animationDelay: `-${Math.random() * 6}s`,
        animationDuration: `${3 + Math.random() * 4}s`,
    }));
    const face = {
        className: 'transition-transform duration-300',
        style: { transform: `translateX(${TURN[gesture] ?? 0}px)` },
    };
    const fur = paint(cat.fur);
    const hat = hatFor(cat);
    const head = cat.fluffy ? FLUFFY_HEAD : HEAD;
    const clip = useId();
    const angel = isAngel(cat);
    const $body = useCatHour(cat);
    // With the light theme, the pupils narrow to a slit by day, and no one naps by night.
    const [theme] = useSettings('theme', 'dark');
    const light = theme === 'light';
    useEffect(() => {
        if (angel) charge(cat);
    }, [angel, cat]);
    // A tap wakes a sleeping cat for a moment; it counts the taps so that each one starts over.
    const [woken, setWoken] = useState(0);
    useEffect(() => {
        if (!woken) return;
        const timer = setTimeout(() => setWoken(0), AWAKE_MS);
        return () => clearTimeout(timer);
    }, [woken]);
    // A cat that is celebrating or upset is wide awake.
    // Nor does one in love doze off or frown.
    if (light && isNight() && gesture === 'sleep') gesture = null;
    if (mood === 'open' && !smitten && isAsleep(cat)) gesture = 'sleep';
    // Now and then Haku shows up carrying its toy, unless the mouth or the face is taken.
    const [play] = useState(Math.random);
    const toy = cat.id === 'blanco' && play < TOY_ODDS && !food && !boxed;
    if (toy && (gesture === 'yawn' || gesture === 'tongue')) gesture = null;
    // A tap on the toy takes it away for a while, and Haku looks sad.
    const [stolen, setStolen] = useState(false);
    const $grab = useRef(0);
    // Taken at least once, so that it pops when it comes back.
    const $taken = useRef(false);
    const [startled, setStartled] = useState(false);
    useEffect(() => {
        if (!stolen) return;
        setStartled(true);
        const surprise = setTimeout(() => setStartled(false), SURPRISE_MS);
        const timer = setTimeout(() => setStolen(false), STOLEN_MS);
        return () => {
            clearTimeout(surprise);
            clearTimeout(timer);
        };
    }, [stolen]);
    const surprised = toy && stolen && startled;
    const sad = toy && stolen && !startled;
    const robbed = surprised || sad;
    if (robbed) gesture = null;
    const steal = event => {
        if (Math.abs(event.clientX - $grab.current) > TAP_PX) return;
        // It is not a tap on the cat.
        event.stopPropagation();
        $taken.current = true;
        setStolen(true);
    };
    const sleeping = gesture === 'sleep';
    if (woken && sleeping) gesture = null;
    // Now and then a grumpy cat shows up with a serious look.
    const [temper] = useState(Math.random);
    if (
        !gesture &&
        !smitten &&
        mood === 'open' &&
        (cat.personality === 'grumpy' || cat.temper) &&
        temper < GLARE_ODDS
    ) {
        gesture = 'glare';
    }
    // It interrupts whatever the cat was doing, a nap included.
    if (sneeze) gesture = sneeze;
    const wake = event => {
        props.onPointerDown?.(event);
        if (sleeping) setWoken(count => count + 1);
    };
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
            onPointerDown={wake}
        >
            <g ref={$body} className='origin-[50px_57px]'>
            <g
                className={cn('origin-[50px_80px] transition-transform duration-500', {
                    'duration-150': sneeze,
                })}
                style={{ transform: SNEEZE[sneeze] ?? `rotate(${TILT[gesture] ?? 0}deg)` }}
            >
                <g
                    fill={cat.ears ? paint(cat.ears) : fur}
                    stroke={INK}
                    strokeWidth='4.5'
                    strokeLinejoin='round'
                >
                    <path
                        d={cat.leftEar ?? EAR}
                        className={cn({ 'origin-[25px_35px] animate-twitch': gesture === 'ears' })}
                    />
                    <path d='M88 50 87 15q-1-9-9-5L51 27Z' />
                </g>
                <g fill='#ff8fb1'>
                    <path d='M19 35 20 19l15 10Z' />
                    <path d='M81 35 80 19 65 29Z' />
                </g>
                {bristled && <path d={SPIKES} fill={fur} stroke={INK} strokeWidth='3.5' />}
                <path
                    d={head}
                    fill={fur}
                    stroke={bristled ? 'none' : INK}
                    strokeWidth='4.5'
                    strokeLinejoin='round'
                />
                {cat.fluffy && (
                    <clipPath id={clip}>
                        <path d={head} />
                    </clipPath>
                )}
                <g clipPath={cat.fluffy ? `url(#${clip})` : undefined}>
                    {cat.patches?.map(([name, color]) => (
                        <path
                            key={name}
                            d={(cat.fluffy && FLUFFY_PATCHES[name]) || PATCHES[name]}
                            fill={paint(color)}
                        />
                    ))}
                </g>
                {/* The patches of a fluffy cat cover the inner half of the outline. */}
                {cat.fluffy && cat.patches && !bristled && (
                    <path
                        d={head}
                        fill='none'
                        stroke={INK}
                        strokeWidth='4.5'
                        strokeLinejoin='round'
                    />
                )}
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
                <g {...face}>
                    {!ownMuzzle && !darkMouth && cat.fluffy && (
                        <path
                            d={FLUFFY_MUZZLE}
                            fill={cat.muzzle ? paint(cat.muzzle) : LIGHT}
                        />
                    )}
                    {!ownMuzzle && !darkMouth && !cat.fluffy && (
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
                    {cat.freckles && (
                        <g fill='#f2789c'>
                            <circle cx='35' cy='69' r='1.8' />
                            <circle cx='30' cy='73' r='1.5' />
                            <circle cx='37' cy='75' r='1.3' />
                            <circle cx='65' cy='69' r='1.8' />
                            <circle cx='70' cy='73' r='1.5' />
                            <circle cx='63' cy='75' r='1.3' />
                        </g>
                    )}
                    <g
                        className={cn('origin-[50px_56px] transition-transform duration-300', {
                            'scale-108': surprised,
                        })}
                    >
                        {eyesFor(
                            cat,
                            robbed ? 'open' : mood,
                            gesture,
                            blink,
                            light && !isNight(),
                        )}
                    </g>
                    <path d='M45 68.5q5-3 10 0-1 5-5 6-4-1-5-6Z' fill='#e8557f' />
                    {gesture === 'yawn' && (
                        <g className='origin-[50px_80px] animate-yawn'>
                            <ellipse
                                cx='50'
                                cy='81'
                                rx='9'
                                ry='10'
                                fill={INK}
                                stroke={darkMouth ? LIGHT : INK}
                                strokeWidth='2.5'
                            />
                            <ellipse cx='50' cy='86' rx='5.5' ry='4' fill='#ff8fb1' />
                        </g>
                    )}
                    {surprised && (
                        <g className='origin-[50px_80px] animate-pop-in'>
                            <path
                                d='M24 43q8-5 16-1M76 43q-8-5-16-1'
                                fill='none'
                                stroke={INK}
                                strokeWidth='3.5'
                                strokeLinecap='round'
                            />
                            <ellipse cx='50' cy='81' rx='6' ry='7' fill={INK} />
                        </g>
                    )}
                    {sad && (
                        <g fill='none' strokeLinecap='round'>
                            <path d='M24 45l15-6M76 45l-15-6' stroke={INK} strokeWidth='3.5' />
                            <path d='M50 74v3m-9 6q9-9 18 0' stroke={INK} strokeWidth='3' />
                            <path
                                d='M27 66q-5 8 0 10t0-10Z'
                                fill='#7dd3fc'
                                className='origin-[27px_66px] animate-pop-in'
                            />
                        </g>
                    )}
                    {gesture !== 'yawn' && !robbed && (
                        <path
                            d='M50 74v3c-1 5-8 5-10 1m10-1c1 5 8 5 10 1'
                            fill='none'
                            stroke={darkMouth ? LIGHT : INK}
                            strokeWidth='3'
                            strokeLinecap='round'
                        />
                    )}
                    {gesture === 'tongue' && (
                        <path
                            d='M45 80q5 2 10 0v5a5 5 0 0 1-10 0Z'
                            fill='#ff8fb1'
                            stroke={INK}
                            strokeWidth='2'
                            strokeLinejoin='round'
                            className='origin-[50px_80px] animate-pop-in'
                        />
                    )}
                    <g stroke={INK} strokeWidth='2.5' strokeLinecap='round'>
                        <path d='M14 61 0 58M15 77 2 82M86 61l14-3M85 77l13 5' />
                    </g>
                    {/* Bigger than the nose itself, so a finger can hit it. */}
                    <circle data-nose cx='50' cy='71' r='12' fill='transparent' />
                    {toy && (
                        <g
                            data-toy
                            className={cn('origin-[50px_80px]', {
                                'pointer-events-none animate-snatch': stolen,
                                'animate-pop-in': !stolen && $taken.current,
                            })}
                            onPointerDown={event => ($grab.current = event.clientX)}
                            onClick={steal}
                        >
                            <MeerkatToy />
                        </g>
                    )}
                </g>
                {hat && <PartyHat {...hat} />}
                {angel && <AngelHalo />}
                {/* Donut frosting stays on the muzzle once it is gone. */}
                {food === 'donut' && bites >= BITES && (
                    <g fill='#ff8fc0'>
                        <ellipse cx='37' cy='76' rx='5' ry='3' />
                        <ellipse cx='62' cy='80' rx='4' ry='2.5' />
                        <circle cx='55' cy='72' r='2' />
                    </g>
                )}
                {food && <CatFood food={food} bites={bites} />}
                {boxed && <CatBox />}
            </g>
            {sneeze === 'achoo' && (
                <g data-sneezing className='pointer-events-none'>
                    <g className='origin-[50px_82px] animate-pop-in fill-sky-200 stroke-sky-600'>
                        <circle cx='24' cy='92' r='4' />
                        <circle cx='38' cy='101' r='3' />
                        <circle cx='63' cy='100' r='4.5' />
                        <circle cx='78' cy='91' r='3' />
                    </g>
                    <text
                        x='50'
                        y='10'
                        textAnchor='middle'
                        fontSize='30'
                        strokeWidth='7'
                        strokeLinejoin='round'
                        paintOrder='stroke'
                        className='origin-[50px_10px] animate-pop-in fill-foreground stroke-background font-heading font-semibold'
                    >
                        ¡achís!
                    </text>
                </g>
            )}
            {gesture === 'sleep' && (
                <path
                    data-asleep
                    d='M78 4h9l-9 9h9M92-8h6l-6 6h6'
                    fill='none'
                    strokeWidth='3'
                    strokeLinecap='round'
                    strokeLinejoin='round'
                    className='animate-rise stroke-foreground'
                />
            )}
            </g>
        </svg>
    );
};
