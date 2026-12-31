// By the device's clock: cats sleep from 10pm to 6am, the sleepy ones from 6pm to 10am, and the
// playful ones never.
export const isAsleep = (cat, date = new Date()) => {
    if (cat.personality === 'playful') return false;
    const hour = date.getHours();
    const [from, to] = cat.personality === 'sleepy' ? [18, 10] : [22, 6];
    return hour >= from || hour < to;
};
