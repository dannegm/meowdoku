import { BOSS, REGULAR_LEVELS } from '@/helpers/levels';

const INITIAL = 6;
const STEP = 3;

// Six levels to start with, and three more for every three solved; the final one asks for all the
// others. Solved ones always show, even if they were reached through random mode.
export const unlockedLevels = completed => {
    const total = REGULAR_LEVELS.length;
    const done = REGULAR_LEVELS.filter(level => completed[level.id]).length;
    const open = Math.min(total, INITIAL + Math.floor(done / STEP) * STEP);
    const levels = REGULAR_LEVELS.filter((level, index) => index < open || completed[level.id]);
    if (BOSS && (done === total || completed[BOSS.id])) levels.push(BOSS);

    const batch = Math.min(STEP, total - open);
    // Solves left until the next batch, or until the final level once all the others are open.
    const remaining = batch ? STEP - (done % STEP) : total - done;

    return { ids: new Set(levels.map(level => level.id)), remaining, batch };
};
