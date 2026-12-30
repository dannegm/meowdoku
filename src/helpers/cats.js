import { CATS } from '@/constants/cats';
import { colorDistance } from '@/helpers/color-distance';
import { activeColor } from '@/helpers/palette';

const MIN_CONTRAST = 0.17;
const MIN_CHOICES = 3;

// The cats that stand out on a color.
const choicesFor = color => {
    const ranked = CATS.map(cat => ({ cat, contrast: colorDistance(cat.fur, color) })).sort(
        (a, b) => b.contrast - a.contrast,
    );
    const count = Math.max(
        MIN_CHOICES,
        ranked.filter(item => item.contrast >= MIN_CONTRAST).length,
    );
    return ranked.slice(0, count).map(item => item.cat);
};

const pick = list => list[Math.floor(Math.random() * list.length)];

export const randomCatFor = region => pick(choicesFor(activeColor(region)));

export const randomCat = previous => pick(CATS.filter(cat => cat !== previous));
