import { CATS } from '@/constants/cats';
import { playSound } from '@/helpers/sound';

// Every cat meows with the voice written in its definition.
export const meow = ({ voice }) => {
    playSound(`meow-${String(voice.sample).padStart(2, '0')}`, 2 ** (voice.pitch / 12));
};

export const meowById = id => {
    const cat = CATS.find(item => item.id === id);
    if (cat) meow(cat);
};
