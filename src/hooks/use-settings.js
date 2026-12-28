import { useSyncExternalStore } from 'react';
import { settings } from '@/services/settings';
import { getByPath } from '@/helpers/objects';

export const useSettings = (path, defaultValue) => {
    const stored = useSyncExternalStore(settings.subscribe, () =>
        path ? getByPath(settings.getAll(), path) : settings.getAll(),
    );
    const value = stored !== undefined ? stored : defaultValue;

    const set = next => {
        const resolved = next instanceof Function ? next(value) : next;
        settings.set(path, resolved);
    };

    return [value, set];
};
