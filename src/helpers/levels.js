import { paintRegions } from '@/helpers/region-colors';
import { createPuzzle } from '@/helpers/solver';
import data from '@/constants/levels.json';

const decode = text => [...text].map(char => parseInt(char, 16));

export const DIFFICULTIES = [
    { label: 'Básico', maxSize: 6, tone: 'text-tier-basic' },
    { label: 'Fácil', maxSize: 8, tone: 'text-tier-easy' },
    { label: 'Intermedio', maxSize: 10, tone: 'text-tier-medium' },
    { label: 'Difícil', maxSize: 12, tone: 'text-tier-hard' },
    { label: 'Experto', maxSize: 15, tone: 'text-tier-expert' },
];

const tierOf = size => DIFFICULTIES.find(item => size <= item.maxSize);

// `regions` holds region ids and `solution` cell indexes; colors are assigned here.
export const buildLevel = ({ id, size, regions, solution }) => ({
    id,
    size,
    difficulty: tierOf(size).label,
    tone: tierOf(size).tone,
    regions: paintRegions(size, regions),
    solution: new Set(solution),
});

// Turns a stored entry into what `buildLevel` takes.
export const parseLevel = ({ size, regions, solution }) => ({
    size,
    regions: decode(regions),
    solution: decode(solution).map((col, row) => row * size + col),
});

// The final level stands apart from the difficulty of its size.
const FINAL_TIER = { difficulty: 'Legendario', tone: 'text-tier-legendary', boss: true };

export const LEVELS = data.map(entry => ({
    ...buildLevel({ id: entry.id, ...parseLevel(entry) }),
    ...(entry.boss && FINAL_TIER),
}));

export const REGULAR_LEVELS = LEVELS.filter(level => !level.boss);
export const BOSS = LEVELS.find(level => level.boss);

export const LEVEL_GROUPS = [...new Set(REGULAR_LEVELS.map(level => level.size))].map(size => ({
    size,
    difficulty: tierOf(size).label,
    tone: tierOf(size).tone,
    levels: REGULAR_LEVELS.filter(level => level.size === size),
}));

export const findLevel = id => LEVELS.find(level => level.id === Number(id));

// Any numbered level but the final one, other than the one given.
export const randomLevelId = current => {
    const others = REGULAR_LEVELS.filter(level => level.id !== current);
    return others[Math.floor(Math.random() * others.length)].id;
};

export const puzzleOf = level => createPuzzle(level.size, level.regions);
