// Once in a while Haku shows up next to Pan.
const DUO_ODDS = 0.2;

export const rollDuo = () => Math.random() < DUO_ODDS;
export const isPan = cat => cat.id === 'negro';
export const isHaku = cat => cat.id === 'blanco';
