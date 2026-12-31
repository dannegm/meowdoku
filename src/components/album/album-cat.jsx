import { useEffect, useState } from 'react';

import { CatIcon } from '@/components/cat-icon';
import { PERSONALITIES } from '@/constants/personalities';
import { rollBox } from '@/helpers/box';

const between = (min, max) => min + Math.random() * (max - min);

// A cat of the album that now and then does something of its own.
export const AlbumCat = ({ cat, ...props }) => {
    const [gesture, setGesture] = useState(null);
    // Drawn on each visit to the album; a tap gets the cat out.
    const [boxed, setBoxed] = useState(() => rollBox(cat));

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
        <CatIcon
            cat={cat}
            gesture={gesture}
            boxed={boxed}
            onPointerDown={() => setBoxed(false)}
            {...props}
        />
    );
};
