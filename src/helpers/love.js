import { isSacredHour } from '@/helpers/sleep';
import { playSound } from '@/helpers/sound';
import { settings } from '@/services/settings';

// A cat stroked until it lets out hearts is charged with love: on a big board, the next time it
// lands right it brings another cat of that board with it. It is spent on that.
export const LOVE_MIN_SIZE = 10;

const HOP = [
    { transform: 'none' },
    { transform: 'translateY(-22%) rotate(-10deg) scale(1.1)', offset: 0.25 },
    { transform: 'translateY(0) rotate(9deg)', offset: 0.5 },
    { transform: 'translateY(-10%) rotate(-6deg)', offset: 0.7 },
    { transform: 'rotate(3deg)', offset: 0.85 },
    { transform: 'none' },
];

export const hop = $art => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    $art?.animate(HOP, { duration: 700, easing: 'ease-in-out' });
};

export const isLoved = cat => Boolean(settings.get(`love.${cat.id}`));

export const charge = (cat, $art) => {
    if (isLoved(cat)) return;
    settings.set(`love.${cat.id}`, true);
    playSound('love');
    hop($art);
};

export const spend = cat => settings.set(`love.${cat.id}`, false);

// A sleepy cat woken up in the sacred hours of sleep, those of every cat, loses its love.
export const disturb = cat => {
    if (cat.personality === 'sleepy' && isSacredHour()) spend(cat);
};
