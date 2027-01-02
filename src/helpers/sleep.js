// By the device's clock: cats sleep from 10pm to 6am, the sleepy ones from 6pm to 10am, and the
// playful ones never.
// When every cat that sleeps does.
const SACRED = [22, 6];

const within = (date, [from, to]) => {
    const hour = date.getHours();
    return hour >= from || hour < to;
};

export const isSacredHour = (date = new Date()) => within(date, SACRED);

export const isAsleep = (cat, date = new Date()) => {
    if (cat.personality === 'playful') return false;
    return within(date, cat.personality === 'sleepy' ? [18, 10] : SACRED);
};
