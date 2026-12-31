// Once in a while a cat shows up inside a cardboard box, the playful ones far more often.
export const rollBox = cat => Math.random() < (cat.personality === 'playful' ? 0.2 : 0.04);
