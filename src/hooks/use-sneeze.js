import { useCallback, useEffect, useRef, useState } from 'react';

import { voiceRate } from '@/helpers/meow';
import { INHALE_MS, SNEEZE_MS } from '@/helpers/sneeze';
import { playSound } from '@/helpers/sound';

// The phase of the sneeze, for `CatIcon`, and what sets it off.
export const useSneeze = () => {
    const [phase, setPhase] = useState(null);
    const $timers = useRef([]);

    const clear = () => $timers.current.forEach(clearTimeout);
    useEffect(() => clear, []);

    const sneeze = useCallback(cat => {
        clear();
        // In the cat's own pitch, which also makes it shorter or longer.
        const rate = voiceRate(cat);
        playSound('sneeze', rate);
        setPhase('inhale');
        $timers.current = [
            setTimeout(setPhase, INHALE_MS / rate, 'achoo'),
            setTimeout(setPhase, SNEEZE_MS / rate, null),
        ];
    }, []);

    return [phase, sneeze];
};
