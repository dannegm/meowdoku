import { useEffect, useRef } from 'react';

import { Fireworks } from '@/components/album/fireworks';
import { PlayCat } from '@/components/play-cat';
import { defaultSettings } from '@/constants/default-settings';
import { nameOf } from '@/helpers/album';
import { useSettings } from '@/hooks/use-settings';

const DURATION_MS = 3600;

// Passes over the board without stopping the game.
export const UnlockBurst = ({ cat, onDone }) => {
    const [album] = useSettings('album', defaultSettings.album);
    const $done = useRef(onDone);
    $done.current = onDone;

    useEffect(() => {
        const timer = setTimeout(() => $done.current(), DURATION_MS);
        return () => clearTimeout(timer);
    }, []);

    return (
        <div
            data-block='UnlockBurst'
            role='status'
            className='pointer-events-none fixed inset-0 z-50 flex flex-col overflow-hidden items-center justify-center gap-4 p-6 text-center'
        >
            <span className='relative flex'>
                <Fireworks />
                <span className='relative flex animate-pop-in'>
                    <PlayCat
                        cat={cat}
                        mood='happy'
                        className='size-40 animate-float'
                        wrapperClassName='pointer-events-auto'
                    />
                </span>
            </span>
            <span className='relative animate-fly-in rounded-3xl bg-brand px-6 py-3 font-heading text-2xl font-bold text-brand-foreground'>
                ¡Desbloqueaste a {nameOf(album, cat)}!
            </span>
            <span className='relative animate-rise rounded-full bg-card px-4 py-2 text-sm font-semibold'>
                Ya está guardado en tu álbum
            </span>
        </div>
    );
};
