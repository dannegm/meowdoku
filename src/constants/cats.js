const tone = (l, c, h) => ({ l, c, h });

const WHITE = tone(0.97, 0.008, 85);
const BLACK = tone(0.29, 0.02, 300);
const ORANGE = tone(0.77, 0.15, 58);
const GRAY = tone(0.68, 0.015, 270);
const CREAM = tone(0.9, 0.055, 80);
const BROWN = tone(0.53, 0.08, 55);
const CHOCOLATE = tone(0.38, 0.055, 45);

// `fur` drives the contrast check against the tile. `patches` name shapes drawn by CatIcon.
export const CATS = [
    { id: 'naranja', fur: ORANGE, stripes: tone(0.66, 0.16, 48) },
    { id: 'gris', fur: GRAY, stripes: tone(0.5, 0.02, 270) },
    { id: 'negro', fur: BLACK, iris: tone(0.87, 0.17, 95) },
    { id: 'blanco', fur: WHITE, iris: tone(0.72, 0.13, 235) },
    { id: 'crema', fur: CREAM, stripes: tone(0.8, 0.09, 70) },
    { id: 'atigrado', fur: BROWN, stripes: tone(0.34, 0.05, 45) },
    { id: 'esmoquin', fur: BLACK, iris: tone(0.82, 0.17, 140), patches: [['blaze', WHITE]] },
    {
        id: 'calico',
        fur: WHITE,
        patches: [
            ['left', ORANGE],
            ['right', BLACK],
        ],
    },
    {
        id: 'siames',
        fur: CREAM,
        iris: tone(0.7, 0.14, 240),
        ears: CHOCOLATE,
        patches: [['mask', CHOCOLATE]],
    },
    { id: 'ruso', fur: tone(0.55, 0.045, 250), iris: tone(0.82, 0.17, 140) },
    { id: 'chocolate', fur: CHOCOLATE, iris: tone(0.8, 0.15, 75) },
    {
        id: 'vaca',
        fur: WHITE,
        ears: BLACK,
        patches: [
            ['right', BLACK],
            ['chin', BLACK],
        ],
    },
    {
        id: 'carey',
        fur: tone(0.34, 0.035, 40),
        iris: tone(0.85, 0.17, 90),
        patches: [
            ['left', ORANGE],
            ['chin', ORANGE],
        ],
    },
    { id: 'bengala', fur: tone(0.8, 0.12, 80), spots: CHOCOLATE, iris: tone(0.78, 0.16, 135) },
    { id: 'bicolor', fur: ORANGE, patches: [['blaze', WHITE]] },
];
