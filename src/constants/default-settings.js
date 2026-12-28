export const defaultSettings = {
    theme: 'dark', // 'dark' | 'light'
    // Spreads the color regions apart.
    colorblindMode: false,
    // Bump the number when levels.json changes: old boards no longer match.
    progressV2: {
        // { [levelId]: true }
        completed: {},
        // In-progress boards, { [levelId]: string } with one of . x c per cell.
        boards: {},
        // Region ids of the cats on each board, in the order they were placed.
        found: {},
        // Seconds spent on each unfinished level, and the best time of each solved one.
        elapsed: {},
        best: {},
        lastLevelId: null,
    },
};
