import { useEffect, useState } from 'react';

import { CatDuo } from '@/components/cat-duo';
import { BITES } from '@/components/cat-food';
import { CatIcon } from '@/components/cat-icon';
import { PERSONALITIES } from '@/constants/personalities';
import { rollBox } from '@/helpers/box';

const between = (min, max) => min + Math.random() * (max - min);

const BITE_MS = 600;

// A cat of the album that now and then does something of its own.
export const AlbumCat = ({ cat, duo, food, mood, ...props }) => {
    const [gesture, setGesture] = useState(null);
    // Drawn on each visit to the album; a tap gets the cat out.
    const [boxed, setBoxed] = useState(() => rollBox(cat));

    const [bites, setBites] = useState(0);
    useEffect(() => {
        setBites(0);
        if (!food) return;
        const timer = setInterval(() => setBites(count => Math.min(count + 1, BITES)), BITE_MS);
        return () => clearInterval(timer);
    }, [food]);
    const Art = duo ? CatDuo : CatIcon;
    // Licks its lips once the snack is gone.
    const full = Boolean(food) && bites >= BITES;

    useEffect(() => {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

        const { gestures } = PERSONALITIES[cat.personality];
        let timer = null;

        const rest = () => {
            setGesture(null);
            timer = setTimeout(act, between(2000, 9000));
        };
        const act = () => {
            setGesture(gestures[Math.floor(Math.random() * gestures.length)]);
            timer = setTimeout(rest, between(900, 2200));
        };
        rest();

        return () => clearTimeout(timer);
    }, [cat.personality]);

    return (
        <Art
            cat={cat}
            gesture={full ? 'tongue' : gesture}
            mood={full ? 'happy' : mood}
            food={food}
            bites={bites}
            boxed={boxed && !duo}
            onPointerDown={() => setBoxed(false)}
            {...props}
        />
    );
};
