// A caress is the pressed pointer going side to side over a cat: a few turns, each after a short
// stretch, so that a tap or a single swipe doesn't count.
const TURNS = 3;
const STRETCH_PX = 10;

let stroke = null;

export const startStroke = x => (stroke = { x, way: 0, turns: 0 });

export const endStroke = () => (stroke = null);

// True once per stroke, when it becomes a caress.
export const moveStroke = x => {
    if (!stroke) return false;
    const step = x - stroke.x;
    const way = Math.sign(step);

    // Going on in the same direction moves the point to measure the way back from.
    if (way === stroke.way) stroke.x = x;
    if (way === stroke.way || Math.abs(step) < STRETCH_PX) return false;

    if (stroke.way) stroke.turns += 1;
    stroke.way = way;
    stroke.x = x;
    if (stroke.turns < TURNS) return false;

    stroke = null;
    return true;
};
