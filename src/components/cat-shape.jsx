import { useId } from 'react';

import { cn } from '@/helpers/utils';

// The little cat of the color markers, on a 24x24 canvas.
export const SILHOUETTE = 'M4 4.6c0-1.2 1.3-1.8 2.2-1.1L9.3 6a10.6 10.6 0 0 1 5.4 0l3.1-2.5c.9-.7 2.2-.1 2.2 1.1v8.6c0 4.3-3.6 7.3-8 7.3s-8-3-8-7.3Z';

export const CatFace = () => (
    <>
        <circle cx='9' cy='12.5' r='1.5' />
        <circle cx='15' cy='12.5' r='1.5' />
        <path d='M10.5 15.5h3L12 17.2Z' />
    </>
);

// The marker of a found color, in the text color: the face is cut out of it.
export const CatShape = ({ className }) => {
    const id = useId();

    return (
        <svg viewBox='0 0 24 24' aria-hidden='true' className={cn(className)}>
            <mask id={id}>
                <rect width='24' height='24' fill='white' />
                <g fill='black'>
                    <CatFace />
                </g>
            </mask>
            <path
                d={SILHOUETTE}
                fill='currentColor'
                stroke='currentColor'
                strokeWidth='2.75'
                strokeLinejoin='round'
                mask={`url(#${id})`}
            />
        </svg>
    );
};
