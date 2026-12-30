// Every palette follows the slot order of `REGIONS` (menta, naranja, café, amarilla, oliva,
// verde, turquesa, celeste, azul, lavanda, morada, magenta, rosa, blanca, gris), so levels keep
// the contrast between neighbors. No red in any of them: it marks a wrong cat.
const list = text => text.split(' ').map(value => `#${value}`);

export const CLASSIC = 'classic';
export const CUSTOM = 'custom';

export const PALETTES = [
    // Its colors are the ones in `REGIONS`.
    { id: CLASSIC, name: 'Clásico' },
    {
        id: 'pastel',
        name: 'Pastel',
        colors: list(
            'c5f5dc ffd3a1 c9a48a fff3a8 cfd48f 9bd8a8 9fe0da cbe8ff a9bdf5 ddccff b99ae0 f0a8e4 ffcfdc ffffff bdbac4',
        ),
    },
    {
        id: 'vivid',
        name: 'Vibrante',
        colors: list(
            '4dffc3 ff8a00 8b4a12 ffe600 9aa800 00a32e 00c2c7 5fd0ff 2b4bff b47cff 6a12c9 ff1fc4 ff94bd ffffff 77767f',
        ),
    },
    {
        id: 'earth',
        name: 'Tierra',
        colors: list(
            'b9d8c2 d98c4a 7a4a32 ecd27a 8f8a3c 4f7348 4f9a94 a9c8d6 4a6a9c b7a0c4 6e4a7e a8487a e3afa6 f4efe4 8d857c',
        ),
    },
    {
        id: 'neon',
        name: 'Neón',
        colors: list(
            '8cffda ffa53d a35a00 f9ff3d b6d100 00d94a 00e5e0 66e0ff 3d5bff c98bff 8a2be2 ff2bd6 ff9ecf ffffff 8a8a99',
        ),
    },
    {
        id: 'contrast',
        name: 'Accesible',
        colors: list(
            'a8e6cf e69f00 6b4200 f0e442 8a8b00 00664d 009e73 56b4e9 0072b2 b9a7e8 4b2a7b cc79a7 f6c6d9 ffffff 6f6f6f',
        ),
    },
];
