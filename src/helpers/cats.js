import { CATS } from '@/constants/cats';
import { REGIONS } from '@/constants/regions';
import { colorDistance } from '@/helpers/color-distance';

const MIN_CONTRAST = 0.17;
const MIN_CHOICES = 3;

// For each region color, the cats that stand out on it.
const CHOICES = REGIONS.map(region => {
    const ranked = CATS.map(cat => ({ cat, contrast: colorDistance(cat.fur, region) })).sort(
        (a, b) => b.contrast - a.contrast,
    );
    const count = Math.max(
        MIN_CHOICES,
        ranked.filter(item => item.contrast >= MIN_CONTRAST).length,
    );
    return ranked.slice(0, count).map(item => item.cat);
});

const pick = list => list[Math.floor(Math.random() * list.length)];

export const randomCatFor = region => pick(CHOICES[region]);

export const randomCat = previous => pick(CATS.filter(cat => cat !== previous));
