import { useEffect, useState } from 'react';

import { CatDuo } from '@/components/cat-duo';
import { BITES } from '@/components/cat-food';
import { CatIcon } from '@/components/cat-icon';
import { CATS } from '@/constants/cats';
import { rollBox } from '@/helpers/box';
import { useIdleGesture } from '@/hooks/use-idle-gesture';

const BITE_MS = 600;
const DEFAULT_CAT = CATS.find(cat => cat.id === 'blanco');

// A cat that now and then does something of its own, and eats what it is served.
export const LiveCat = ({ cat = DEFAULT_CAT, duo, boxable, food, mood, ...props }) => {
    const gesture = useIdleGesture(cat);
    // Drawn on each visit; a tap gets the cat out.
    const [boxed, setBoxed] = useState(() => Boolean(boxable) && rollBox(cat));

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
