import { Button as ButtonPrimitive } from '@base-ui/react/button';
import { cva } from 'class-variance-authority';

import { cn } from '@/helpers/utils';

const buttonVariants = cva(
    'inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-transparent text-sm font-medium whitespace-nowrap transition-all outline-none select-none focus-visible:ring-3 focus-visible:ring-ring active:translate-y-px disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-5 [&_svg]:shrink-0',
    {
        variants: {
            variant: {
                default: 'bg-brand text-brand-foreground hover:bg-brand/90',
                secondary: 'bg-muted text-foreground hover:bg-muted/70',
                ghost: 'hover:bg-muted',
            },
            size: {
                default: 'h-11 px-4',
                icon: 'size-11',
                stacked: 'h-16 flex-1 flex-col gap-1 text-xs',
            },
        },
        defaultVariants: { variant: 'default', size: 'default' },
    },
);

export const Button = ({ className, variant, size, render, nativeButton = !render, ...props }) => (
    <ButtonPrimitive
        data-slot='button'
        className={cn(buttonVariants({ variant, size }), className)}
        render={render}
        nativeButton={nativeButton}
        {...props}
    />
);
