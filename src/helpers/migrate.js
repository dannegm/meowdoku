import { defaultSettings } from '@/constants/default-settings';
import { settings } from '@/services/settings';

// The numbered levels were all replaced, so only the daily history carries over.
export const PREVIOUS_KEYS = ['progressV3', 'progressV2'];
const KEY = 'progressV4';

export const migrateProgress = previous => ({
    ...defaultSettings[KEY],
    daily: { done: previous.daily?.done ?? {} },
});

// Carries the progress over once. The old entries are left untouched.
export const migrateStoredProgress = () => {
    const previous = PREVIOUS_KEYS.map(key => settings.get(key)).find(Boolean);
    if (!previous || settings.get('migratedV4', false)) return;

    settings.set(KEY, migrateProgress(previous));
    settings.set('migratedV4', true);
};
