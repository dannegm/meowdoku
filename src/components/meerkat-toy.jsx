const INK = '#4a2440';
const FUR = '#a89788';
const DARK = '#3f322e';
const CREAM = '#f1ebe1';
const LIMB = '#9c8a7b';
const OUTLINE = { stroke: INK, strokeWidth: 4, strokeLinejoin: 'round', strokeLinecap: 'round' };
const TAIL = 'M150 214c24 4 40 4 52-4';

// Haku's favorite toy, a little plush meerkat, held sideways in the mouth of a CatIcon: drawn on
// its own 220x260 canvas and brought under the muzzle, with the fangs that bite it on top.
export const MeerkatToy = () => (
    <>
        <g transform='translate(50 87.1) rotate(90) scale(0.1167) translate(-112 -130)'>
            <path d={TAIL} fill='none' stroke={INK} strokeWidth='26' strokeLinecap='round' />
            <path d={TAIL} fill='none' stroke={FUR} strokeWidth='18' strokeLinecap='round' />
            <path d='M68 104C54 138 42 180 50 222q55 22 114 0c10-46-6-88-22-118Z' fill={FUR} {...OUTLINE} />
            <path d='M76 116c-10 30-14 70-4 106q30 10 58 0c10-36 4-78-8-106Z' fill={CREAM} />
            <g fill={DARK} {...OUTLINE}>
                <circle cx='50' cy='56' r='16' />
                <circle cx='171' cy='56' r='16' />
            </g>
            <path
                d='M110 14c42 0 62 26 62 60 0 36-26 54-62 54S48 110 48 74c0-34 20-60 62-60Z'
                fill={FUR}
                {...OUTLINE}
            />
            <ellipse cx='110' cy='86' rx='48' ry='38' fill={CREAM} />
            <g fill={DARK}>
                <circle cx='82' cy='68' r='16' />
                <circle cx='138' cy='68' r='16' />
                <ellipse cx='110' cy='92' rx='13' ry='10' />
            </g>
            <g fill='#fff'>
                <circle cx='86' cy='64' r='4.5' />
                <circle cx='142' cy='64' r='4.5' />
            </g>
            <g fill={LIMB} {...OUTLINE}>
                <ellipse cx='66' cy='228' rx='26' ry='17' />
                <ellipse cx='150' cy='228' rx='26' ry='17' />
            </g>
        </g>
        <path
            d='M41 79.75l2 5.5 2.75-4.75ZM54.25 80.5l2.75 4.75 2-5.5Z'
            fill='#fff'
            stroke={INK}
            strokeWidth='1'
            strokeLinejoin='round'
        />
    </>
);
