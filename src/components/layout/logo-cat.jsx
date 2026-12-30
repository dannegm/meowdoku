import { useEffect, useState } from 'react';

import { Fireworks } from '@/components/album/fireworks';
import { CatIcon } from '@/components/cat-icon';
import { defaultSettings } from '@/constants/default-settings';
import { foundCats } from '@/helpers/album';
import { randomCat } from '@/helpers/cats';
import { settings } from '@/services/settings';

const FIREWORKS_MS = 1700;

// Found cats that haven't shown up here yet: their first time gets fireworks.
const newcomers = album => foundCats(album).filter(cat => !cat.starter && !album.greeted?.[cat.id]);

export const LogoCat = () => {
    const [cat, setCat] = useState(() => {
        const album = settings.get('album', defaultSettings.album);
        const fresh = newcomers(album);
        return randomCat(
            null,
            foundCats(album).filter(item => !fresh.includes(item)),
        );
    });
    const [party, setParty] = useState(0);

    useEffect(() => {
        if (!party) return;
        const timer = setTimeout(() => setParty(0), FIREWORKS_MS);
        return () => clearTimeout(timer);
    }, [party]);

    const change = () => {
        const [fresh] = newcomers(settings.get('album', defaultSettings.album));
        if (!fresh) return setCat(randomCat);
        settings.set(`album.greeted.${fresh.id}`, true);
        setCat(fresh);
        setParty(count => count + 1);
    };

    return (
        <span className='relative z-40 flex shrink-0'>
            {/* A single pulse, born where the cat is and behind it. */}
            {party > 0 && <Fireworks key={party} pulses={1} reach={4.5} />}

            <button
                type='button'
                aria-label='Cambiar de gato'
                className='relative rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring'
                onClick={change}
            >
                {/* The key restarts the wiggle for every new cat. */}
                <span key={cat.id} className='flex animate-wiggle-in'>
                    <CatIcon cat={cat} className='size-16 animate-float' />
                </span>
            </button>
        </span>
    );
};
