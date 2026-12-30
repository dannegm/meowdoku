import { defaultSettings } from '@/constants/default-settings';
import { getByPath, setByPath } from '@/helpers/objects';

// Keeps the old name: changing it would lose everyone's progress.
const STORAGE_KEY = 'meowdoku:settings';
const CHANNEL = 'settings';
const listeners = new Set();

// The settings are read from localStorage once and kept here, so reading one doesn't parse the
// whole thing again and every reader of the same path gets the same object back (what React
// needs to know nothing changed). It is replaced when a setting changes, here or in another tab.
let cache = null;

const read = () => {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        return stored ? { ...defaultSettings, ...JSON.parse(stored) } : { ...defaultSettings };
    } catch {
        return { ...defaultSettings };
    }
};

const getAll = () => (cache ??= read());

const emit = () => {
    const value = getAll();
    listeners.forEach(cb => cb(value));
};

// One channel for the whole page, opened the first time somebody listens. (Each hook used to
// open its own, and every message reached all of them.)
let channel = null;

const ensureListening = () => {
    if (channel) return;

    channel = new BroadcastChannel(CHANNEL);

    const receive = next => {
        if (JSON.stringify(next) === JSON.stringify(cache)) return;
        cache = next;
        emit();
    };

    channel.addEventListener('message', event => receive(event.data));

    window.addEventListener('storage', event => {
        if (event.key !== STORAGE_KEY) return;
        try {
            receive(
                event.newValue
                    ? { ...defaultSettings, ...JSON.parse(event.newValue) }
                    : { ...defaultSettings },
            );
        } catch {
            // best-effort: ignore
        }
    });
};

const setAll = value => {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
        cache = value;
        ensureListening();
        channel.postMessage(value);
        emit();
    } catch {
        // best-effort: ignore
    }
};

const get = (path, defaultValue) => {
    if (!path) return getAll();
    const value = getByPath(getAll(), path);
    return value !== undefined ? value : defaultValue;
};

const set = (path, value) => {
    const updated = setByPath(getAll(), path, value);
    setAll(updated);
};

const subscribe = callback => {
    ensureListening();
    listeners.add(callback);
    return () => listeners.delete(callback);
};

const handleCommand = ({ path, value }) => {
    set(path, value);
};

const registerDevTools = () => {
    window.settings = { get, set, getAll, setAll };
};

export const settings = { get, set, getAll, setAll, subscribe, handleCommand, registerDevTools };
