import { CATS } from '@/constants/cats';
import { PREVIOUS_KEYS, migrateProgress } from '@/helpers/migrate';

const APP = 'purrdoku';
// Backups saved before the rename.
const OLD_APP = 'meowdoku';
// Must follow the progress key in the settings: other keys mean other boards.
const KEY = 'progressV4';

const isObject = value => Boolean(value) && typeof value === 'object' && !Array.isArray(value);

// Keeps only the entries with the expected shape: the file comes from outside.
const pick = (value, isValid) =>
    Object.fromEntries(
        Object.entries(isObject(value) ? value : {}).filter(
            ([key, item]) => !key.includes('.') && isValid(item),
        ),
    );

const isNumber = value => Number.isFinite(value) && value >= 0;
const isStars = value => [1, 2, 3].includes(value);

const combine = (mine, theirs, choose) => {
    const result = { ...theirs, ...mine };
    Object.keys(mine).forEach(key => {
        if (key in theirs) result[key] = choose(mine[key], theirs[key]);
    });
    return result;
};

// `book` carries the unlocked book levels to another browser, such as the installed app.
export const serializeBackup = (progress, album, book) =>
    JSON.stringify({ app: APP, key: KEY, progress, album, book });

export const hasBook = text => JSON.parse(text).book === true;

// Same rule for the cat album: found cats add up and what is already here wins.
export const mergeAlbum = (current, text) => {
    const incoming = JSON.parse(text).album;
    const known = id => CATS.some(cat => cat.id === id);
    const merge = (name, isValid) => ({
        ...pick(incoming?.[name], isValid),
        ...current[name],
    });
    const unlocked = merge('unlocked', value => typeof value === 'string');
    const names = merge('names', value => typeof value === 'string' && value.length <= 16);

    return {
        ...current,
        unlocked: Object.fromEntries(Object.entries(unlocked).filter(([id]) => known(id))),
        names,
    };
};

// Adds the backup to what is already here: nothing gets lost by restoring.
export const mergeBackup = (current, text) => {
    const data = JSON.parse(text);
    const known = data?.key === KEY || PREVIOUS_KEYS.includes(data?.key);
    if (![APP, OLD_APP].includes(data?.app) || !known || !isObject(data.progress)) {
        throw new Error('Not a purrdoku backup');
    }

    const incoming = data.key === KEY ? data.progress : migrateProgress(data.progress);
    const merge = (name, isValid, choose = mine => mine) =>
        combine(current[name] ?? {}, pick(incoming[name], isValid), choose);

    return {
        ...current,
        completed: merge('completed', value => value === true),
        best: merge('best', isNumber, Math.min),
        stars: merge('stars', isStars, Math.max),
        elapsed: merge('elapsed', isNumber),
        boards: merge('boards', value => typeof value === 'string' && /^[.xc]+$/.test(value)),
        found: merge('found', value => Array.isArray(value) && value.every(isNumber)),
        hinted: merge('hinted', value => value === true),
        daily: {
            done: combine(
                current.daily?.done ?? {},
                pick(incoming.daily?.done, item => isNumber(item?.time) && isStars(item?.stars)),
                mine => mine,
            ),
        },
        lastLevelId:
            current.lastLevelId ?? (isNumber(incoming.lastLevelId) ? incoming.lastLevelId : null),
        lastBookLevelId:
            current.lastBookLevelId ??
            (/^b\d+$/.test(incoming.lastBookLevelId) ? incoming.lastBookLevelId : null),
    };
};

// Phones offer the share sheet (also inside the installed app); elsewhere the file downloads.
export const saveBackup = async (progress, album, book) => {
    const file = new File([serializeBackup(progress, album, book)], 'purrdoku-avance.json', {
        type: 'application/json',
    });

    if (navigator.canShare?.({ files: [file] })) {
        // Closing the share sheet rejects; there is nothing to do about it.
        await navigator.share({ files: [file] }).catch(() => {});
        return;
    }

    const link = document.createElement('a');
    link.href = URL.createObjectURL(file);
    link.download = file.name;
    link.click();
    URL.revokeObjectURL(link.href);
};
