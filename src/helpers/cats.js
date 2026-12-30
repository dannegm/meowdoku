import { colorDistance } from '@/helpers/color-distance';
import { activeColor } from '@/helpers/palette';
import { foundCats } from '@/helpers/album';
import { defaultSettings } from '@/constants/default-settings';
import { settings } from '@/services/settings';

const MIN_CONTRAST = 0.17;
const MIN_CHOICES = 3;

// Only cats already in the album show up.
const owned = () => foundCats(settings.get('album', defaultSettings.album));

// The ones that stand out on a color.
const choicesFor = color => {
    const ranked = owned()
        .map(cat => ({ cat, contrast: colorDistance(cat.fur, color) }))
        .sort((a, b) => b.contrast - a.contrast);
    const count = Math.max(
        // With very few cats, keep out at least the one that blends in the most.
        Math.min(MIN_CHOICES, ranked.length - 1),
        ranked.filter(item => item.contrast >= MIN_CONTRAST).length,
    );
    return ranked.slice(0, count).map(item => item.cat);
};

const pick = list => list[Math.floor(Math.random() * list.length)];

export const randomCatFor = region => pick(choicesFor(activeColor(region)));

export const randomCat = (previous, cats = owned()) => pick(cats.filter(cat => cat !== previous));
