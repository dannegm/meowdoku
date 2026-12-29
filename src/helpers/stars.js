// Seconds within which a level still earns the speed star.
export const parTime = size => size * size * 3;

// Solving gives three stars; a hint (or seeing the solution) and going over time each cost one.
export const starsFor = ({ size, time, hinted }) =>
    3 - (hinted ? 1 : 0) - (time > parTime(size) ? 1 : 0);

// Levels solved before stars existed are rated by their best time.
export const starsOf = (progress, level) => {
    if (!progress.completed[level.id]) return 0;
    const best = progress.best?.[level.id] ?? Infinity;
    return progress.stars?.[level.id] ?? starsFor({ size: level.size, time: best });
};
