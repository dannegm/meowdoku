import { Link } from '@tanstack/react-router';
import { CaretRightIcon } from '@phosphor-icons/react';

export const HomeLink = ({ to, icon: Icon, title, description }) => (
    <Link
        to={to}
        data-block='HomeLink'
        className='flex items-center gap-3 rounded-3xl bg-card p-4 transition-[scale] active:scale-98'
    >
        <span className='flex size-12 shrink-0 items-center justify-center rounded-2xl bg-brand text-brand-foreground'>
            <Icon weight='fill' className='size-6' />
        </span>
        <span className='flex flex-1 flex-col'>
            <span className='font-heading text-lg font-semibold'>{title}</span>
            <span className='text-sm text-muted-foreground'>{description}</span>
        </span>
        <CaretRightIcon weight='bold' className='size-5 shrink-0 text-muted-foreground' />
    </Link>
);
