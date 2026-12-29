import { paintRegions } from '@/helpers/region-colors';
import { createPuzzle } from '@/helpers/solver';
import data from '@/constants/levels.json';

const decode = text => [...text].map(char => parseInt(char, 16));

export const DIFFICULTIES = [
    { label: 'Básico', maxSize: 6 },
    { label: 'Fácil', maxSize: 8 },
    { label: 'Intermedio', maxSize: 10 },
    { label: 'Difícil', maxSize: 12 },
    { label: 'Experto', maxSize: 15 },
];

export const difficultyOf = size => DIFFICULTIES.find(item => size <= item.maxSize).label;

// `regions` holds region ids and `solution` cell indexes; colors are assigned here.
export const buildLevel = ({ id, size, regions, solution }) => ({
    id,
    size,
    difficulty: difficultyOf(size),
    regions: paintRegions(size, regions),
    solution: new Set(solution),
});

export const RAW_LEVELS = data.map(level => ({
    id: level.id,
    size: level.size,
    regions: decode(level.regions),
    solution: decode(level.solution).map((col, row) => row * level.size + col),
}));

export const LEVELS = RAW_LEVELS.map(buildLevel);

export const LEVEL_GROUPS = [...new Set(LEVELS.map(level => level.size))].map(size => ({
    size,
    difficulty: difficultyOf(size),
    levels: LEVELS.filter(level => level.size === size),
}));

export const findLevel = id => LEVELS.find(level => level.id === Number(id));

export const puzzleOf = level => createPuzzle(level.size, level.regions);
