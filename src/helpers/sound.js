import { defaultSettings } from '@/constants/default-settings';
import { settings } from '@/services/settings';

// Sound effects from public/sounds, through Web Audio so they overlap and start at once.
const SOUNDS = [
    'plop',
    'angry',
    'spell',
    'shine',
    'bell',
    'whoosh',
    'purr',
    'love',
    'sneeze',
    'click-01',
    'click-02',
    'click-03',
    ...Array.from({ length: 10 }, (_, index) => `meow-${String(index + 1).padStart(2, '0')}`),
];

let context = null;
const buffers = {};

const load = name =>
    (buffers[name] ??= fetch(`/sounds/${name}.mp3`)
        .then(response => response.arrayBuffer())
        .then(data => context.decodeAudioData(data))
        .catch(() => {
            delete buffers[name];
            return null;
        }));

// Browsers only let audio start from a gesture, and iOS suspends it again in the background.
const unlock = () => {
    if (!window.AudioContext) return;

    if (!context) {
        context = new AudioContext();
        SOUNDS.forEach(load);
    }
    if (context.state !== 'running') context.resume().catch(() => {});
};

export const initSound = () => {
    for (const event of ['touchend', 'mousedown', 'keydown']) {
        window.addEventListener(event, unlock, { capture: true, passive: true });
    }
};

// Silent until the first tap of the visit, instead of sounding late.
export const playSound = async (name, rate = 1) => {
    if (!context || !settings.get('sound', true)) return;

    const buffer = await load(name);
    if (!buffer) return;

    const source = context.createBufferSource();
    source.buffer = buffer;
    // Also changes the pitch.
    source.playbackRate.value = rate;
    // Squared, so the slider feels even to the ear.
    const gain = context.createGain();
    gain.gain.value = settings.get('volume', defaultSettings.volume) ** 2;
    source.connect(gain).connect(context.destination);
    source.start();
};

export const randomClick = () => `click-0${1 + Math.floor(Math.random() * 3)}`;

export const playClick = () => playSound(randomClick());
