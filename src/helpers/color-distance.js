// Perceptual distance between two oklch colors, taking the worst case across normal vision and
// the three kinds of color blindness (Machado et al. 2009 matrices, severity 1, linear RGB).
const VISIONS = [
    [
        [1, 0, 0],
        [0, 1, 0],
        [0, 0, 1],
    ],
    [
        [0.152286, 1.052583, -0.204868],
        [0.114503, 0.786281, 0.099216],
        [-0.003882, -0.048116, 1.051998],
    ],
    [
        [0.367322, 0.860646, -0.227968],
        [0.280085, 0.672501, 0.047413],
        [-0.01182, 0.04294, 0.968881],
    ],
    [
        [1.255528, -0.076749, -0.178779],
        [-0.078411, 0.930809, 0.147602],
        [0.004733, 0.691367, 0.3039],
    ],
];

const clamp = value => Math.min(1, Math.max(0, value));

const toLinearRgb = ({ l, c, h }) => {
    const a = c * Math.cos((h * Math.PI) / 180);
    const b = c * Math.sin((h * Math.PI) / 180);
    const long = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
    const medium = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
    const short = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
    return [
        clamp(4.0767416621 * long - 3.3077115913 * medium + 0.2309699292 * short),
        clamp(-1.2684380046 * long + 2.6097574011 * medium - 0.3413193965 * short),
        clamp(-0.0041960863 * long - 0.7034186147 * medium + 1.707614701 * short),
    ];
};

const toOklab = ([r, g, b]) => {
    const long = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
    const medium = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
    const short = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    return [
        0.2104542553 * long + 0.793617785 * medium - 0.0040720468 * short,
        1.9779984951 * long - 2.428592205 * medium + 0.4505937099 * short,
        0.0259040371 * long + 0.7827717662 * medium - 0.808675766 * short,
    ];
};

const simulate = color => {
    const rgb = toLinearRgb(color);
    return VISIONS.map(matrix =>
        toOklab(matrix.map(row => clamp(row[0] * rgb[0] + row[1] * rgb[1] + row[2] * rgb[2]))),
    );
};

// Normal vision weighs double: most players have it.
const WEIGHTS = [0.5, 1, 1, 1.3];

export const colorDistance = (first, second) => {
    const [a, b] = [simulate(first), simulate(second)];
    return Math.min(
        ...a.map((lab, i) => Math.hypot(...lab.map((value, k) => value - b[i][k])) * WEIGHTS[i]),
    );
};
