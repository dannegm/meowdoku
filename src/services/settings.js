import { defaultSettings } from '@/constants/default-settings';
import { getByPath, setByPath } from '@/helpers/objects';

const STORAGE_KEY = 'meowdoku:settings';
const listeners = new Set();

const read = () => {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        return stored ? { ...defaultSettings, ...JSON.parse(stored) } : defaultSettings;
    } catch {
        return defaultSettings;
    }
};

let cache = read();

const notify = () => listeners.forEach(callback => callback());

const get = (path, defaultValue) => {
    const value = getByPath(cache, path);
    return value !== undefined ? value : defaultValue;
};

const set = (path, value) => {
    cache = setByPath(cache, path, value);
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(cache));
    } catch {}
    notify();
};

const subscribe = callback => {
    listeners.add(callback);
    return () => listeners.delete(callback);
};

window.addEventListener('storage', event => {
    if (event.key !== STORAGE_KEY) return;
    cache = read();
    notify();
});

export const settings = { get, set, subscribe };
