// Palette tuned with helpers/color-distance.js: colors differ in lightness, not only in hue, so
// they stay apart with color blindness too.
// No red on purpose: on a game board it reads as an error.
export const REGIONS = [
    { name: 'menta', l: 0.91, c: 0.129, h: 162 },
    { name: 'naranja', l: 0.78, c: 0.167, h: 64 },
    { name: 'café', l: 0.46, c: 0.108, h: 60 },
    { name: 'amarilla', l: 0.93, c: 0.181, h: 95 },
    { name: 'oliva', l: 0.65, c: 0.137, h: 110 },
    { name: 'verde', l: 0.52, c: 0.186, h: 154 },
    { name: 'turquesa', l: 0.69, c: 0.146, h: 188 },
    { name: 'celeste', l: 0.85, c: 0.125, h: 244 },
    { name: 'azul', l: 0.58, c: 0.236, h: 267 },
    { name: 'lavanda', l: 0.73, c: 0.145, h: 300 },
    { name: 'morada', l: 0.47, c: 0.209, h: 303 },
    { name: 'magenta', l: 0.63, c: 0.255, h: 336 },
    { name: 'rosa', l: 0.86, c: 0.126, h: 354 },
    { name: 'blanca', l: 0.99, c: 0, h: 98 },
    { name: 'gris', l: 0.6, c: 0.011, h: 287 },
];

// The colors on screen come from the chosen palette, set as CSS variables (helpers/palette.js).
export const regionColor = id => `var(--region-${id})`;

// What goes on top of a region: white over the dark ones.
export const regionInk = id => `var(--region-ink-${id})`;
