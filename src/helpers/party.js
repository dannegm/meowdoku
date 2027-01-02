// Party hats, by the device's date (month-day). Pan and Haku wear theirs on their own birthday;
// on the days below, every cat has one.
const BIRTHDAYS = { negro: '05-17', blanco: '12-19' };
const EVERYONE = ['04-01', '12-31'];

const HATS = { negro: { color: '#e5383b', tilt: -9 }, blanco: { color: '#3b82f6', tilt: 9 } };
// For the rest of the cats.
const COLORS = ['#ff8fc0', '#ffc93c', '#2ec4b6', '#a06cd5', '#57cc62', '#ff9142'];
const TILTS = [-12, -7, 7, 12];

const pick = list => list[Math.floor(Math.random() * list.length)];

// Drawn once per cat and visit, so a hat never changes color while on screen.
const drawn = {};

const monthDay = date =>
    [date.getMonth() + 1, date.getDate()].map(part => String(part).padStart(2, '0')).join('-');

export const hatFor = (cat, date = new Date()) => {
    const today = monthDay(date);
    if (!EVERYONE.includes(today) && BIRTHDAYS[cat.id] !== today) return null;
    return HATS[cat.id] ?? (drawn[cat.id] ??= { color: pick(COLORS), tilt: pick(TILTS) });
};

// The angel days of Skibidi and Dugui: a halo, and love for no reason at all.
const ANGELS = { skibidi: '02-22', dugui: '01-23' };

export const isAngel = (cat, date = new Date()) => ANGELS[cat.id] === monthDay(date);
