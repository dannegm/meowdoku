import { useSyncExternalStore } from 'react';

import { settings } from '@/services/settings';

// defaultValue must be referentially stable (a primitive or a module constant).
export const useSettings = (path, defaultValue) => {
    const value = useSyncExternalStore(settings.subscribe, () => settings.get(path, defaultValue));

    const set = next => {
        const resolved = next instanceof Function ? next(settings.get(path, defaultValue)) : next;
        settings.set(path, resolved);
    };

    return [value, set];
};
