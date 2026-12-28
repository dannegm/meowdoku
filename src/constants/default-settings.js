export const defaultSettings = {
    theme: 'dark', // 'dark' | 'light'
    // Outlines the color regions. No UI yet.
    colorblindMode: false,
    progress: {
        // { [levelId]: true }
        completed: {},
        // In-progress boards, { [levelId]: string } with one of . x c per cell.
        boards: {},
        // Region ids of the cats on each board, in the order they were placed.
        found: {},
        lastLevelId: null,
    },
};
