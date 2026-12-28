export const defaultSettings = {
    theme: 'dark', // 'dark' | 'light'
    progress: {
        // { [levelId]: true }
        completed: {},
        // In-progress boards, { [levelId]: string } with one of . x c per cell.
        boards: {},
        lastLevelId: null,
    },
};
