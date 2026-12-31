import { useEffect, useState } from 'react';
import { CircleNotchIcon, InfoIcon } from '@phosphor-icons/react';

import { forceRefresh } from '@/helpers/app-update';
import { cn } from '@/helpers/utils';
import { useAppUpdate } from '@/hooks/use-app-update';

const EXPAND_DELAY_MS = 600;
const EXPANDED_MS = 3000;

// A bubble in the corner that says there is a new version, then shrinks to its icon.
export const AppUpdateBubble = () => {
    const available = useAppUpdate();
    const [expanded, setExpanded] = useState(false);
    const [refreshing, setRefreshing] = useState(false);

    useEffect(() => {
        if (!available) return;
        const expand = setTimeout(() => setExpanded(true), EXPAND_DELAY_MS);
        const collapse = setTimeout(() => setExpanded(false), EXPAND_DELAY_MS + EXPANDED_MS);

        return () => {
            clearTimeout(expand);
            clearTimeout(collapse);
            setExpanded(false);
        };
    }, [available]);

    if (!available) return null;

    const open = expanded || refreshing;

    return (
        <button
            type='button'
            data-block='AppUpdateBubble'
            disabled={refreshing}
            aria-label='Nueva actualización disponible, toca para actualizar'
            onClick={() => {
                setRefreshing(true);
                forceRefresh();
            }}
            className='fixed bottom-[max(0.75rem,env(safe-area-inset-bottom))] left-3 z-60 flex h-11 animate-in items-center overflow-hidden rounded-full bg-tier-expert text-sm font-bold text-background duration-500 fade-in-0 slide-in-from-left-full'
        >
            <span className='flex size-11 shrink-0 items-center justify-center'>
                {refreshing && <CircleNotchIcon weight='bold' className='size-5 animate-spin' />}
                {!refreshing && <InfoIcon weight='bold' className='size-5' />}
            </span>
            <span
                className={cn(
                    'overflow-hidden whitespace-nowrap transition-[max-width,padding,opacity] duration-500 ease-in-out',
                    { 'max-w-48 pr-4 opacity-100': open, 'max-w-0 pr-0 opacity-0': !open },
                )}
            >
                {refreshing && 'Actualizando…'}
                {!refreshing && 'Nueva actualización'}
            </span>
        </button>
    );
};
