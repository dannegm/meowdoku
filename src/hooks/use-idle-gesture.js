import { useEffect, useState } from 'react';

import { PERSONALITIES } from '@/constants/personalities';

const between = (min, max) => min + Math.random() * (max - min);

// What a cat does on its own now and then, according to its personality.
export const useIdleGesture = ({ personality }) => {
    const [gesture, setGesture] = useState(null);

    useEffect(() => {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

        const { gestures } = PERSONALITIES[personality];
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
    }, [personality]);

    return gesture;
};
