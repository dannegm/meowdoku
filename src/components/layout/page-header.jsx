import { Link } from '@tanstack/react-router';
import { ArrowLeftIcon } from '@phosphor-icons/react';

import { ThemeToggle } from '@/components/layout/theme-toggle';
import { Button } from '@/ui/button';

export const PageHeader = ({ title }) => (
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
        <h1 className='flex-1 text-center text-2xl font-semibold'>{title}</h1>
        <ThemeToggle />
    </header>
);
