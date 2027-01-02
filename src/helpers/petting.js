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

// A ref for what can be stroked: a touch that sets off sideways belongs to the cat, so the page
// doesn't scroll under it until the finger is lifted. One that sets off up or down still scrolls.
export const holdScroll = $element => {
    if (!$element) return;
    let from = null;
    let held = null;

    const start = ({ touches: [touch] }) => {
        from = touch;
        held = null;
    };
    const move = event => {
        const [touch] = event.touches;
        held ??=
            Math.abs(touch.clientX - from.clientX) > Math.abs(touch.clientY - from.clientY);
        if (held && event.cancelable) event.preventDefault();
    };

    $element.addEventListener('touchstart', start, { passive: true });
    $element.addEventListener('touchmove', move, { passive: false });
    return () => {
        $element.removeEventListener('touchstart', start);
        $element.removeEventListener('touchmove', move);
    };
};
