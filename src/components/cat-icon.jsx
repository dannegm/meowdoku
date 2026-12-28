import { cn } from '@/helpers/utils';

const INK = '#4a2440';

const EYES = {
    open: (
        <g className='origin-[50px_56px] animate-blink'>
            <ellipse cx='33' cy='56' rx='7.5' ry='9' fill={INK} />
            <ellipse cx='67' cy='56' rx='7.5' ry='9' fill={INK} />
            <g fill='#fff'>
                <circle cx='35.5' cy='52.5' r='3' />
                <circle cx='69.5' cy='52.5' r='3' />
                <circle cx='31' cy='60' r='1.6' />
                <circle cx='65' cy='60' r='1.6' />
            </g>
        </g>
    ),
    happy: (
        <g fill='none' stroke={INK} strokeWidth='5' strokeLinecap='round'>
            <path d='M25 59q8-12 16 0' />
            <path d='M59 59q8-12 16 0' />
        </g>
    ),
    upset: (
        <g fill='none' stroke={INK} strokeWidth='5' strokeLinecap='round' strokeLinejoin='round'>
            <path d='M26 50l13 7-13 7' />
            <path d='M74 50l-13 7 13 7' />
        </g>
    ),
};

export const CatIcon = ({ mood = 'open', className, ...props }) => (
    <svg
        viewBox='0 0 100 100'
        aria-hidden='true'
        className={cn('overflow-visible', className)}
        {...props}
    >
        <g fill='#ffac5f' stroke={INK} strokeWidth='4.5' strokeLinejoin='round'>
            <path d='M12 50 13 15q1-9 9-5l27 17Z' />
            <path d='M88 50 87 15q-1-9-9-5L51 27Z' />
        </g>
        <g fill='#ff8fb1'>
            <path d='M19 35 20 19l15 10Z' />
            <path d='M81 35 80 19 65 29Z' />
        </g>
        <path
            d='M50 21c27 0 43 17 43 37 0 23-19 34-43 34S7 81 7 58c0-20 16-37 43-37Z'
            fill='#ffac5f'
            stroke={INK}
            strokeWidth='4.5'
        />
        <g stroke='#e67a2e' strokeWidth='5' strokeLinecap='round'>
            <path d='M50 27v11' />
            <path d='M37 29l3 8' />
            <path d='M63 29l-3 8' />
        </g>
        <ellipse cx='50' cy='75' rx='21' ry='13' fill='#fff5e6' />
        <g fill='#ff6f91' opacity='0.55'>
            <ellipse cx='20' cy='70' rx='8' ry='5' />
            <ellipse cx='80' cy='70' rx='8' ry='5' />
        </g>
        {EYES[mood]}
        <path d='M45 68.5q5-3 10 0-1 5-5 6-4-1-5-6Z' fill='#e8557f' />
        <path
            d='M50 74v3c-1 5-8 5-10 1m10-1c1 5 8 5 10 1'
            fill='none'
            stroke={INK}
            strokeWidth='3'
            strokeLinecap='round'
        />
        <g stroke={INK} strokeWidth='2.5' strokeLinecap='round'>
            <path d='M14 61 0 58M15 77 2 82M86 61l14-3M85 77l13 5' />
        </g>
    </svg>
);
