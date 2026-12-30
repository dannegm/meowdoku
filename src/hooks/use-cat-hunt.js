import { useLayoutEffect, useState } from 'react';

import { CATS } from '@/constants/cats';
import { defaultSettings } from '@/constants/default-settings';
import { drawCat } from '@/helpers/album';
import { CAT } from '@/helpers/board';
import { settings } from '@/services/settings';
import { useSettings } from '@/hooks/use-settings';

const byId = id => CATS.find(cat => cat.id === id);

// Each correct cat of the daily level draws who it is, once per day and cell, so placing it again
// doesn't draw again. At most one new cat per day.
export const useCatHunt = (level, board) => {
    const [album] = useSettings('album', defaultSettings.album);
    const [bursting, setBursting] = useState(false);
    const roll = level.date ? album.rolls[level.date] : null;

    // Before painting, so the tile never shows one cat and then another.
    useLayoutEffect(() => {
        if (!level.date) return;
        const path = `album.rolls.${level.date}`;

        level.solution.forEach(cell => {
            if (board[cell] !== CAT || settings.get(`${path}.cells.${cell}`)) return;
            const current = settings.get('album', defaultSettings.album);
            const { cat, isNew } = drawCat(current, !settings.get(`${path}.cat`));
            settings.set(`${path}.cells.${cell}`, cat.id);
            if (!isNew) return;
            settings.set(`album.unlocked.${cat.id}`, level.date);
            settings.set(`${path}.cat`, cat.id);
            setBursting(true);
        });
    }, [board, level.date, level.solution]);

    const cat = byId(roll?.cat);
    const skins = Object.fromEntries(
        Object.entries(roll?.cells ?? {}).map(([cell, id]) => [cell, byId(id)]),
    );
    const saveName = name => {
        if (name) settings.set(`album.names.${cat.id}`, name);
        settings.set(`album.rolls.${level.date}.named`, true);
    };

    return {
        cat,
        skins,
        bursting: bursting && Boolean(cat),
        endBurst: () => setBursting(false),
        // Found but not introduced yet.
        waiting: Boolean(cat && !roll.named),
        saveName,
    };
};
