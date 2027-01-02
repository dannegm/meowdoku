// Once in a while a cat sneezes after landing on a board; in the album, tapping its nose does it.
const ODDS = 1 / 30;
const NOSE_TAPS = 3;
const PAUSE_MS = 1500;

// Both follow sneeze.mp3 at its own pitch: the breath in, the pause and the burst.
export const INHALE_MS = 280;
export const SNEEZE_MS = 1100;

export const rollSneeze = () => Math.random() < ODDS;

let tapped = null;
let taps = 0;
let last = 0;

// Counts a tap on a nose and says when it is time to sneeze.
export const tapNose = cat => {
    const now = Date.now();
    taps = tapped === cat.id && now - last < PAUSE_MS ? taps + 1 : 1;
    tapped = cat.id;
    last = now;
    if (taps < NOSE_TAPS) return false;

    taps = 0;
    return true;
};

// The X's around the cat are blown away from it for a moment.
export const blowMarks = ($cell, size, delay) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const cells = $cell.parentElement.children;
    const cell = Number($cell.dataset.cell);
    const [row, col] = [Math.floor(cell / size), cell % size];

    for (const y of [-1, 0, 1]) {
        for (const x of [-1, 0, 1]) {
            if ((!x && !y) || col + x < 0 || col + x >= size) continue;
            const $mark = cells[(row + y) * size + col + x]?.querySelector(':scope > svg');
            $mark?.animate(
                [
                    { transform: 'none' },
                    { transform: `translate(${x * 35}%, ${y * 35}%) rotate(${x * 25}deg)` },
                    { transform: 'none' },
                ],
                { duration: 450, delay, easing: 'ease-out' },
            );
        }
    }
};
