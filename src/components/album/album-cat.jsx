import { useEffect, useState } from 'react';

import { CatIcon } from '@/components/cat-icon';
import { PERSONALITIES } from '@/constants/personalities';

const between = (min, max) => min + Math.random() * (max - min);

// A cat of the album that now and then does something of its own.
export const AlbumCat = ({ cat, ...props }) => {
    const [gesture, setGesture] = useState(null);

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

    return <CatIcon cat={cat} gesture={gesture} {...props} />;
};
