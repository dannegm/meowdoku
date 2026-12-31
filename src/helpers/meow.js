import { CATS } from '@/constants/cats';
import { playSound } from '@/helpers/sound';

// Every cat has a voice of its own: a sample and a pitch, in semitones. The eighth sample is kept
// for the grumpy ones. New cats go at the end of the list, so nobody's voice changes.
const SAMPLES = [1, 2, 3, 4, 5, 6, 7, 9, 10];
const PITCHES = [0, -2.5, 2.5, -4, 4, 1.25];
const GRUMPY_SAMPLE = 8;
const GRUMPY_PITCHES = [0, -3, 3];

// Cats that trade voices: Haku (`blanco`) with Trufa (`carey`), Dugui with Humo (`gris`).
const SWAPS = { blanco: 'carey', carey: 'blanco', dugui: 'gris', gris: 'dugui' };

const voiceOf = who => {
    const cat = SWAPS[who.id] ? CATS.find(item => item.id === SWAPS[who.id]) : who;
    const peers = CATS.filter(item => Boolean(item.grumpy) === Boolean(cat.grumpy));
    const index = peers.findIndex(item => item.id === cat.id);

    if (cat.grumpy) {
        return { sample: GRUMPY_SAMPLE, pitch: GRUMPY_PITCHES[index % GRUMPY_PITCHES.length] };
    }
    return {
        sample: SAMPLES[index % SAMPLES.length],
        pitch: PITCHES[Math.floor(index / SAMPLES.length) % PITCHES.length],
    };
};

export const meowById = id => {
    const cat = CATS.find(item => item.id === id);
    if (cat) meow(cat);
};

export const meow = cat => {
    const { sample, pitch } = voiceOf(cat);
    playSound(`meow-${String(sample).padStart(2, '0')}`, 2 ** (pitch / 12));
};
