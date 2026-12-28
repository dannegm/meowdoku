import { cn } from '@/helpers/utils';

export const MarkIcon = ({ className, ...props }) => (
    <svg
        viewBox='0 0 24 24'
        fill='none'
        stroke='currentColor'
        strokeWidth='6'
        strokeLinecap='round'
        aria-hidden='true'
        className={cn(className)}
        {...props}
    >
        {['M6 6l12 12', 'M18 6 6 18'].map(line => (
            <path
                key={line}
                d={line}
                pathLength='1'
                className='animate-draw [stroke-dasharray:1]'
            />
        ))}
    </svg>
);
