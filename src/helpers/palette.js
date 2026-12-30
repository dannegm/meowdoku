import { CLASSIC, CUSTOM, PALETTES } from '@/constants/palettes';
import { REGIONS } from '@/constants/regions';
import { colorDistance, hexToOklch, oklchToHex } from '@/helpers/color-distance';
import { settings } from '@/services/settings';

const HEX = /^#[0-9a-f]{6}$/i;

const classic = REGIONS.map(oklchToHex);

export const hexesOf = (id, custom) => {
    if (id === CUSTOM) return classic.map((hex, i) => (HEX.test(custom?.[i]) ? custom[i] : hex));
    return PALETTES.find(palette => palette.id === id)?.colors ?? classic;
};

const activeHexes = () =>
    hexesOf(settings.get('palette', CLASSIC), settings.get('customPalette', null));

export const activeColor = region => hexToOklch(activeHexes()[region]);

// The classic name closest to what the region looks like now, so hints can still name colors.
export const regionName = region => {
    if (settings.get('palette', CLASSIC) === CLASSIC) return REGIONS[region].name;
    const color = activeColor(region);
    const distances = REGIONS.map(other => colorDistance(color, other));
    return REGIONS[distances.indexOf(Math.min(...distances))].name;
};

export const applyPalette = hexes => {
    const { style } = document.documentElement;
    hexes.forEach((hex, region) => {
        const dark = hexToOklch(hex).l < 0.66;
        style.setProperty(`--region-${region}`, hex);
        style.setProperty(`--region-ink-${region}`, dark ? '#fff' : 'var(--board-ink)');
    });
};
