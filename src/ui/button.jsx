import { Button as ButtonPrimitive } from '@base-ui/react/button';
import { cva } from 'class-variance-authority';

import { cn } from '@/helpers/utils';

const buttonVariants = cva(
    'inline-flex shrink-0 items-center justify-center gap-2 rounded-2xl font-heading font-semibold whitespace-nowrap outline-none select-none transition-[scale,opacity] active:scale-95 focus-visible:ring-3 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-40 [&_svg]:pointer-events-none [&_svg]:shrink-0',
    {
        variants: {
            variant: {
                default: 'bg-brand text-brand-foreground',
                secondary: 'bg-card text-foreground',
                destructive: 'bg-destructive text-white',
                ghost: 'text-foreground active:bg-muted',
            },
            size: {
                default: 'h-13 px-6 text-lg [&_svg]:size-6',
                icon: 'size-11 [&_svg]:size-6',
                stacked: 'h-18 flex-1 flex-col gap-1 text-sm [&_svg]:size-7',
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
