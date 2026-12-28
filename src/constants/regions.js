// Index = region id in levels.json. The generator spreads ids so neighbors contrast.
export const REGIONS = [
    { name: 'roja', hue: 20 },
    { name: 'naranja', hue: 55 },
    { name: 'ámbar', hue: 80 },
    { name: 'amarilla', hue: 102 },
    { name: 'lima', hue: 125 },
    { name: 'verde', hue: 150 },
    { name: 'turquesa', hue: 178 },
    { name: 'cian', hue: 205 },
    { name: 'celeste', hue: 232 },
    { name: 'azul', hue: 260 },
    { name: 'índigo', hue: 285 },
    { name: 'morada', hue: 310 },
    { name: 'rosa', hue: 345 },
    { name: 'café', hue: 60, chroma: 0.05, shade: -0.14 },
    { name: 'gris', hue: 280, chroma: 0.008, shade: 0.02 },
];

export const regionColor = id => {
    const { hue, chroma, shade = 0 } = REGIONS[id];
    const chromaValue = chroma ?? 'var(--region-chroma)';
    return `oklch(calc(var(--region-lightness) + ${shade}) ${chromaValue} ${hue})`;
};
