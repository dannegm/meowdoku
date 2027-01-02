import { useCallback, useEffect, useRef, useState } from 'react';

import { INHALE_MS, SNEEZE_MS } from '@/helpers/sneeze';
import { playSound } from '@/helpers/sound';

// The phase of the sneeze, for `CatIcon`, and what sets it off.
export const useSneeze = () => {
    const [phase, setPhase] = useState(null);
    const $timers = useRef([]);

    const clear = () => $timers.current.forEach(clearTimeout);
    useEffect(() => clear, []);

    const sneeze = useCallback(() => {
        clear();
        playSound('sneeze');
        setPhase('inhale');
        $timers.current = [
            setTimeout(setPhase, INHALE_MS, 'achoo'),
            setTimeout(setPhase, SNEEZE_MS, null),
        ];
    }, []);

    return [phase, sneeze];
};
