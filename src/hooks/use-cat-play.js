import { useEffect, useRef, useState } from 'react';

import { FOODS } from '@/components/cat-food';
import { releaseHearts } from '@/helpers/hearts';
import { charge } from '@/helpers/love';
import { meow } from '@/helpers/meow';
import { endStroke, holdScroll, moveStroke, startStroke } from '@/helpers/petting';
import { tapForPrank } from '@/helpers/prank';
import { tapNose } from '@/helpers/sneeze';
import { playSound } from '@/helpers/sound';
import { useSneeze } from '@/hooks/use-sneeze';

// As long as the purr sample.
const PURR_MS = 3000;
// Not every caress lets out hearts: one of every 2 to 4, drawn again each time.
const untilHearts = () => 2 + Math.floor(Math.random() * 3);

// What a finger does to a cat: taps (meow, pranks, sneeze) and caresses. `targetProps` go on
// whatever is touched, with the cat as its first drawing; `artProps` go on the cat.
export const useCatPlay = cat => {
    const [angry, setAngry] = useState(false);
    const [petted, setPetted] = useState(false);
    const [food, setFood] = useState(null);
    const [sneeze, startSneeze] = useSneeze();
    // The click that ends a caress is not a tap.
    const $caressed = useRef(false);
    const $timers = useRef({});
    const $toHearts = useRef(untilHearts());

    const later = (key, ms, run) => {
        clearTimeout($timers.current[key]);
        $timers.current[key] = setTimeout(run, ms);
    };

    // Another cat in the same place starts calm.
    useEffect(() => {
        setAngry(false);
        setPetted(false);
        setFood(null);
        const timers = $timers.current;
        return () => Object.values(timers).forEach(clearTimeout);
    }, [cat.id]);

    const onPointerDown = event => {
        $caressed.current = false;
        startStroke(event.clientX);
    };

    const onPointerMove = event => {
        if (!moveStroke(event.clientX)) return;
        $caressed.current = true;
        playSound('purr');
        setPetted(true);
        later('purr', PURR_MS, () => setPetted(false));

        $toHearts.current -= 1;
        if ($toHearts.current > 0) return;
        $toHearts.current = untilHearts();
        const $art = event.currentTarget.querySelector('svg');
        charge(cat, $art);
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        releaseHearts($art, PURR_MS);
    };

    const onClick = event => {
        if ($caressed.current) return;
        // Taps on the nose count apart from the ones that set off a prank.
        if (event.target.closest('[data-nose]')) {
            if (!tapNose(cat)) return meow(cat);
            return startSneeze(cat);
        }
        const prank = tapForPrank(cat, event.currentTarget.querySelector('svg'));
        if (prank?.name === 'hearts') return playSound('purr');
        if (prank?.name === 'feast') {
            setFood(FOODS[Math.floor(Math.random() * FOODS.length)]);
            later('meal', prank.duration, () => setFood(null));
        }
        if (prank?.name !== 'angry') return meow(cat);
        playSound('angry');
        setAngry(true);
        later('anger', prank.duration, () => setAngry(false));
    };

    return {
        artProps: {
            mood: (angry && 'upset') || (petted && 'happy') || null,
            bristled: angry,
            sneeze,
            food,
        },
        targetProps: {
            ref: holdScroll,
            onPointerDown,
            onPointerMove,
            onPointerUp: endStroke,
            onPointerCancel: endStroke,
            onPointerLeave: endStroke,
            onClick,
        },
        caressed: () => $caressed.current,
    };
};
