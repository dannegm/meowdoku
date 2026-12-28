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

export const LEVELS = data.map(level => ({
    id: level.id,
    size: level.size,
    difficulty: difficultyOf(level.size),
    regions: paintRegions(level.size, decode(level.regions)),
    solution: new Set(decode(level.solution).map((col, row) => row * level.size + col)),
}));

export const LEVEL_GROUPS = [...new Set(LEVELS.map(level => level.size))].map(size => ({
    size,
    difficulty: difficultyOf(size),
    levels: LEVELS.filter(level => level.size === size),
}));

export const findLevel = id => LEVELS.find(level => level.id === Number(id));

export const puzzleOf = level => createPuzzle(level.size, level.regions);
