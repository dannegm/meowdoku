// Reads a user agent. Shared by the app and api/visit.js, so it stays import-free.
const BOT = /bot\b|crawl|spider|slurp|preview|facebookexternalhit|headless|lighthouse/i;

// The first that matches wins: in-app browsers and Edge also call themselves Chrome or Safari.
const BROWSERS = [
    ['Instagram', /Instagram/],
    ['Facebook', /FBAN|FBAV/],
    ['TikTok', /musical_ly|BytedanceWebview/i],
    ['Edge', /Edg(e|A|iOS)?\//],
    ['Opera', /OPR\//],
    ['Samsung Internet', /SamsungBrowser/],
    ['Firefox', /Firefox|FxiOS/],
    ['Chrome', /Chrome|CriOS/],
    ['Safari', /Safari/],
];
const SYSTEMS = [
    ['iOS', /iPhone|iPad|iPod/],
    ['Android', /Android/],
    ['Windows', /Windows/],
    ['macOS', /Mac OS X/],
    ['Linux', /Linux/],
];

const match = (list, agent) => list.find(([, pattern]) => pattern.test(agent))?.[0] ?? 'Otro';

// Cubot is a phone brand, not a bot.
export const isBotAgent = agent => BOT.test(agent.replace(/cubot/gi, ''));
export const browserOf = agent => match(BROWSERS, agent);
export const systemOf = agent => match(SYSTEMS, agent);
