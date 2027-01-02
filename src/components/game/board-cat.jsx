import { useEffect, useRef, useState } from 'react';

import { CatDuo } from '@/components/cat-duo';
import { CatIcon } from '@/components/cat-icon';
import { randomCatFor } from '@/helpers/cats';
import { hop } from '@/helpers/love';
import { isPan, rollDuo } from '@/helpers/duo';
import { meow, voiceRate } from '@/helpers/meow';
import { isAsleep } from '@/helpers/sleep';
import { INHALE_MS, blowMarks, rollSneeze } from '@/helpers/sneeze';
import { useIdleGesture } from '@/hooks/use-idle-gesture';
import { useSneeze } from '@/hooks/use-sneeze';

// Long enough for the meow of the landing to be over.
const SNEEZE_DELAY_MS = 700;
// So the cat is seen landing before the one it brings.
const LOVE_DELAY_MS = 600;

// Picks its cat once, when it lands on the tile, unless the daily level already drew one.
// `vocal` is read on landing: the cat meows then, and not for boards restored or revealed.
export const BoardCat = ({ region, drawn, vocal, size, sneezes, onLand, ...props }) => {
    const [picked] = useState(() => randomCatFor(region));
    const [meows] = useState(vocal);
    const [duo] = useState(rollDuo);
    const cat = drawn ?? picked;
    const [sneezing] = useState(() => sneezes && meows && rollSneeze());
    const [sneeze, startSneeze] = useSneeze();
    const $art = useRef(null);
    // Taps belong to the game here: the cat moves on its own and takes caresses, nothing else.
    const gesture = useIdleGesture(cat);

    // The wait lets the daily level swap in the cat it drew before anyone is heard.
    useEffect(() => {
        if (!meows) return;
        const timer = setTimeout(() => meow(cat));
        return () => clearTimeout(timer);
    }, [cat, meows]);

    const $land = useRef(onLand);
    $land.current = onLand;
    useEffect(() => {
        if (!meows) return;
        const timer = setTimeout(() => {
            if ($land.current?.(cat)) hop($art.current);
        }, LOVE_DELAY_MS);
        return () => clearTimeout(timer);
    }, [cat, meows]);

    useEffect(() => {
        if (!sneezing || isAsleep(cat)) return;
        const timer = setTimeout(() => {
            startSneeze(cat);
            const $cell = $art.current.closest('[data-cell]');
            blowMarks($cell, size, INHALE_MS / voiceRate(cat));
        }, SNEEZE_DELAY_MS);
        return () => clearTimeout(timer);
    }, [cat, sneezing, size, startSneeze]);

    const Art = duo && isPan(cat) ? CatDuo : CatIcon;

    return (
        <Art
            ref={$art}
            cat={cat}
            data-cat={cat.id}
            gesture={gesture}
            sneeze={sneeze}
            {...props}
        />
    );
};
