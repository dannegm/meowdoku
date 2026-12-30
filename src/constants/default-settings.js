export const defaultSettings = {
    theme: 'dark', // 'dark' | 'light'
    // Spreads the color regions apart.
    colorblindMode: false,
    // Fills with X everything a correct cat rules out.
    autoMark: false,
    // Colors of the board regions; `customPalette` holds the 15 hex colors of the custom one.
    palette: 'classic',
    customPalette: null,
    // Bump the number when levels.json changes: old boards no longer match.
    progressV4: {
        // { [levelId]: true }
        completed: {},
        // In-progress boards, { [levelId]: string } with one of . x c per cell.
        boards: {},
        // Region ids of the cats on each board, in the order they were placed.
        found: {},
        // Seconds spent on each unfinished level, and the best time of each solved one.
        elapsed: {},
        best: {},
        // Stars of each solved level, and the unfinished ones where a hint or the solution was seen.
        stars: {},
        hinted: {},
        // Daily levels solved: { done: { [YYYY-MM-DD]: { time, stars } } }
        daily: { done: {} },
        lastLevelId: null,
    },
};
