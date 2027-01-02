import { CATS } from '@/constants/cats';
import { playSound } from '@/helpers/sound';

// The playback rate of a cat's voice.
export const voiceRate = ({ voice }) => 2 ** (voice.pitch / 12);

// Every cat meows with the voice written in its definition.
export const meow = cat => {
    playSound(`meow-${String(cat.voice.sample).padStart(2, '0')}`, voiceRate(cat));
};

export const meowById = id => {
    const cat = CATS.find(item => item.id === id);
    if (cat) meow(cat);
};
