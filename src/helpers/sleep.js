import { settings } from '@/services/settings';

// By the device's clock: cats sleep from 10pm to 6am, the sleepy ones from 6pm to 10am, and the
// playful ones never.
// When every cat that sleeps does.
const SACRED = [22, 6];

const within = (date, [from, to]) => {
    const hour = date.getHours();
    return hour >= from || hour < to;
};

export const isSacredHour = (date = new Date()) => within(date, SACRED);

// From 6pm to 6am. Only then does the light theme disturb anyone's sleep.
export const isNight = (date = new Date()) => within(date, [18, 6]);

// With the light theme on at night every cat is up, but the sleepy ones, who then keep everyone
// else's hours.
const isLight = () => settings.get('theme', 'dark') === 'light';

export const isAsleep = (cat, date = new Date(), light = isLight()) => {
    if (cat.personality === 'playful') return false;
    if (light && isNight(date)) return cat.personality === 'sleepy' && within(date, SACRED);
    return within(date, cat.personality === 'sleepy' ? [18, 10] : SACRED);
};
