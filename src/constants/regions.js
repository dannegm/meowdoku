// Palette tuned with helpers/color-distance.js: colors differ in lightness, not only in hue, so
// they stay apart with color blindness too.
// No red on purpose: on a game board it reads as an error.
export const REGIONS = [
    { name: 'marina', l: 0.36, c: 0.09, h: 240 },
    { name: 'naranja', l: 0.69, c: 0.157, h: 62 },
    { name: 'café', l: 0.45, c: 0.077, h: 62 },
    { name: 'amarilla', l: 0.88, c: 0.179, h: 97 },
    { name: 'crema', l: 0.9, c: 0.041, h: 90 },
    { name: 'lima', l: 0.78, c: 0.174, h: 130 },
    { name: 'verde', l: 0.54, c: 0.151, h: 157 },
    { name: 'turquesa', l: 0.7, c: 0.135, h: 181 },
    { name: 'celeste', l: 0.83, c: 0.1, h: 226 },
    { name: 'azul', l: 0.58, c: 0.188, h: 260 },
    { name: 'lavanda', l: 0.73, c: 0.129, h: 290 },
    { name: 'morada', l: 0.48, c: 0.149, h: 309 },
    { name: 'rosa', l: 0.79, c: 0.172, h: 355 },
    { name: 'gris', l: 0.61, c: 0.014, h: 288 },
    { name: 'blanca', l: 0.98, c: 0, h: 99 },
];

export const regionColor = id => {
    const { l, c, h } = REGIONS[id];
    return `oklch(${l} ${c} ${h})`;
};

// Dark regions need light marks on top.
export const isDarkRegion = id => REGIONS[id].l < 0.66;
