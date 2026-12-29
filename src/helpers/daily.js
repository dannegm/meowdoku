import { buildLevel, parseLevel } from '@/helpers/levels';
import pool from '@/constants/daily-levels.json';

const DAY_MS = 86_400_000;

const pad = value => String(value).padStart(2, '0');

// Local calendar date, as YYYY-MM-DD.
export const dateKey = (date = new Date()) =>
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

const dayNumber = key => Math.round(Date.parse(`${key}T00:00:00Z`) / DAY_MS);

// A leap year of levels of their own, one per date; everyone gets the same one.
export const dailyLevel = key => {
    const day = dayNumber(key);

    return {
        ...buildLevel({ id: `day-${key}`, ...parseLevel(pool[day % pool.length]) }),
        date: key,
        number: day,
    };
};

// Consecutive days solved, counting back from today (or yesterday, while today is still open).
export const streakOf = (done = {}, today = dateKey()) => {
    let day = dayNumber(today);
    const solved = new Set(Object.keys(done).map(dayNumber));
    if (!solved.has(day)) day -= 1;

    let streak = 0;
    while (solved.has(day - streak)) streak += 1;
    return streak;
};
