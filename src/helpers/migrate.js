import { settings } from '@/services/settings';
// { [id before the 9-per-size levels]: id now }, only for the levels that were kept.
import IDS from '@/constants/level-ids-v2.json';

export const PREVIOUS_KEY = 'progressV2';
const KEY = 'progressV3';

const BY_LEVEL = ['completed', 'boards', 'found', 'elapsed', 'best', 'stars', 'hinted'];

// Daily boards aren't numbered levels: their ids stay.
const moveIds = entries =>
    Object.fromEntries(
        Object.entries(entries ?? {}).flatMap(([id, value]) => {
            const next = /^\d+$/.test(id) ? IDS[id] : id;
            return next === undefined ? [] : [[next, value]];
        }),
    );

export const migrateProgress = previous => ({
    ...previous,
    ...Object.fromEntries(BY_LEVEL.map(name => [name, moveIds(previous[name])])),
    daily: { done: previous.daily?.done ?? {} },
    lastLevelId: IDS[previous.lastLevelId] ?? null,
});

// Carries the progress over once. The old entry is left untouched.
export const migrateStoredProgress = () => {
    const previous = settings.get(PREVIOUS_KEY);
    if (!previous || settings.get('migratedV3', false) || !Object.keys(IDS).length) return;

    settings.set(KEY, migrateProgress(previous));
    settings.set('migratedV3', true);
};
