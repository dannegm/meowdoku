const INK = '#4a2440';

// Covers a cat of CatIcon up to the eyes, so only they and the ears peek out.
export const CatBox = () => (
    <g stroke={INK} strokeWidth='3.5' strokeLinejoin='round'>
        <path d='M-2 67-13 57 9 55 16 67ZM102 67l11-10-22-2-7 12Z' fill='#a87744' />
        <path d='M-2 67h104l-4 33H2Z' fill='#c8955c' />
        <path d='M42 67h16v13H42Z' fill='#e2bd8b' stroke='none' />
    </g>
);
