import { REGIONS } from '@/constants/regions';
import { colorDistance } from '@/helpers/color-distance';

const DISTANCES = REGIONS.map(a => REGIONS.map(b => colorDistance(a, b)));

const bestBy = (items, scoreOf) =>
    items.reduce((best, item) => (scoreOf(item) > scoreOf(best) ? item : best));

const closest = (color, others) => Math.min(...others.map(other => DISTANCES[color][other]));

// The `count` most distinct colors of the palette (farthest-point selection).
const pickColors = count => {
    const all = REGIONS.map((_, id) => id);
    const picked = [0];
    while (picked.length < count) {
        const free = all.filter(id => !picked.includes(id));
        picked.push(bestBy(free, id => closest(id, picked)));
    }
    return picked;
};

const neighborsOf = (size, regions, region) => {
    const found = new Set();
    regions.forEach((value, cell) => {
        if (value !== region) return;
        if (cell % size > 0) found.add(regions[cell - 1]);
        if (cell % size < size - 1) found.add(regions[cell + 1]);
        if (cell >= size) found.add(regions[cell - size]);
        if (cell < size * (size - 1)) found.add(regions[cell + size]);
    });
    found.delete(region);
    return [...found];
};

// Recolors a level so that touching regions get the most different colors available.
export const paintRegions = (size, regions) => {
    const borders = new Map(
        [...new Set(regions)].map(region => [region, neighborsOf(size, regions, region)]),
    );
    const colors = new Map();
    const free = pickColors(borders.size);

    [...borders.keys()]
        .sort((a, b) => borders.get(b).length - borders.get(a).length)
        .forEach(region => {
            const painted = borders
                .get(region)
                .filter(other => colors.has(other))
                .map(other => colors.get(other));
            const color = painted.length ? bestBy(free, id => closest(id, painted)) : free[0];
            colors.set(region, color);
            free.splice(free.indexOf(color), 1);
        });

    return regions.map(region => colors.get(region));
};
