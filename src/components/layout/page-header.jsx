import { Link } from '@tanstack/react-router';
import { ArrowLeftIcon } from '@phosphor-icons/react';

import { ThemeToggle } from '@/components/layout/theme-toggle';
import { cn } from '@/helpers/utils';
import { Button } from '@/ui/button';

// `actions` are extra buttons before the theme one.
export const PageHeader = ({ title, actions }) => (
    <header className='flex items-center gap-2'>
        <Button
            variant='secondary'
            size='icon'
            aria-label='Volver a los niveles'
            render={<Link to='/' />}
            nativeButton={false}
        >
            <ArrowLeftIcon weight='bold' />
        </Button>
        {/* The padding keeps the title centered with an extra button on the right. */}
        <h1 className={cn('flex-1 text-center text-2xl font-semibold', { 'pl-13': actions })}>
            {title}
        </h1>
        {actions}
        <ThemeToggle />
    </header>
);
