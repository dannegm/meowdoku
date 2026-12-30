import { useEffect, useState } from 'react';

// How long the last cat takes to appear (the `wiggle-in` animation).
const LAND_MS = 600;
// Delay between one diagonal of the board and the next, and how long each shine lasts.
export const SWEEP_STEP_MS = 45;
const SHINE_MS = 500;

// Once solved: the last cat lands (null), a shine sweeps the board ('sweep') and then the win
// screen shows ('done').
export const useWinSequence = (solved, size) => {
    const [phase, setPhase] = useState(null);

    useEffect(() => {
        if (!solved) return;
        const sweep = (size - 1) * 2 * SWEEP_STEP_MS + SHINE_MS;
        const timers = [
            setTimeout(() => setPhase('sweep'), LAND_MS),
            setTimeout(() => setPhase('done'), LAND_MS + sweep),
        ];

        return () => {
            timers.forEach(clearTimeout);
            setPhase(null);
        };
    }, [solved, size]);

    return phase;
};
