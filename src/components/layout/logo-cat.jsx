import { useEffect, useRef, useState } from 'react';

import { Fireworks } from '@/components/album/fireworks';
import { LiveCat } from '@/components/live-cat';
import { defaultSettings } from '@/constants/default-settings';
import { rollBox } from '@/helpers/box';
import { foundCats } from '@/helpers/album';
import { isPan, rollDuo } from '@/helpers/duo';
import { randomCat } from '@/helpers/cats';
import { disturb } from '@/helpers/love';
import { settings } from '@/services/settings';
import { meow } from '@/helpers/meow';
import { isAsleep } from '@/helpers/sleep';
import { useCatPlay } from '@/hooks/use-cat-play';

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
    const [boxed, setBoxed] = useState(() => rollBox(cat));
    const [duo, setDuo] = useState(rollDuo);
    // A tap changes the cat, so of the album's play only the caress is left.
    const { artProps, targetProps, caressed } = useCatPlay(cat);
    const { onClick: _, ...strokes } = targetProps;

    useEffect(() => {
        if (!party) return;
        const timer = setTimeout(() => setParty(0), FIREWORKS_MS);
        return () => clearTimeout(timer);
    }, [party]);

    const $awakeUntil = useRef(0);

    const change = () => {
        if (caressed()) return;
        // The first tap on a boxed cat only gets it out.
        if (boxed) {
            setBoxed(false);
            meow(cat);
            return;
        }
        // The first tap on a sleeping cat only wakes it up.
        if (isAsleep(cat) && Date.now() > $awakeUntil.current) {
            $awakeUntil.current = Date.now() + 3000;
            disturb(cat);
            meow(cat);
            return;
        }
        const [fresh] = newcomers(settings.get('album', defaultSettings.album));
        const next = fresh ?? randomCat(cat);
        setCat(next);
        setBoxed(!fresh && rollBox(next));
        setDuo(rollDuo());
        meow(next);
        if (!fresh) return;
        settings.set(`album.greeted.${fresh.id}`, true);
        setParty(count => count + 1);
    };

    return (
        <span className='relative z-40 flex shrink-0'>
            {/* A single pulse, born where the cat is and behind it. */}
            {party > 0 && <Fireworks key={party} pulses={1} reach={4.5} />}

            <button
                type='button'
                aria-label='Cambiar de gato'
                className='relative touch-pan-y select-none rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring'
                {...strokes}
                onClick={change}
            >
                {/* The key restarts the wiggle for every new cat. */}
                <span key={cat.id} className='flex animate-wiggle-in'>
                    <LiveCat
                        cat={cat}
                        duo={duo && isPan(cat) && !boxed}
                        boxed={boxed}
                        mood={artProps.mood ?? 'open'}
                        className='size-16 animate-float'
                    />
                </span>
            </button>
        </span>
    );
};
