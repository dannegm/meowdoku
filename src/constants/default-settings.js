export const defaultSettings = {
    theme: 'dark', // 'dark' | 'light'
    sound: true,
    volume: 0.5, // 0 to 1
    // Spreads the color regions apart.
    colorblindMode: false,
    // Fills with X everything a correct cat rules out.
    autoMark: false,
    // Shows every level and cat, ringing the ones a player wouldn't see yet.
    admin: false,
    // Set by the book's QR: shows the tab with its levels. `homeTab`: 'app' | 'book'.
    bookOwner: false,
    homeTab: 'app',
    // Colors of the board regions; `customPalette` holds the 15 hex colors of the custom one.
    palette: 'classic',
    customPalette: null,
    // Bump the number when levels.json changes: old boards no longer match.
    // Cats found in the daily level. `rolls`: per date, the cat drawn for each cell, the new one
    // found and whether it was named. `unlocked`: { [catId]: date }. `greeted`: shown on the home.
    album: { rolls: {}, unlocked: {}, names: {}, greeted: {} },
    // { [catId]: true } for the cats charged with love.
    love: {},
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
        // The same for the book's levels.
        lastBookLevelId: null,
    },
};
