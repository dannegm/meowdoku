// A caress is the pressed pointer going side to side over a cat: a few turns, each after a short
// stretch, so that a tap or a single swipe doesn't count. One that goes on for 3 to 5 seconds,
// drawn each time, is a long one.
const TURNS = 3;
const STRETCH_PX = 10;
// Going this long without turning back starts the count of a long one over.
const REST_MS = 800;

let stroke = null;

export const startStroke = x => {
    const now = Date.now();
    const lasting = 3000 + Math.random() * 2000;
    stroke = { x, way: 0, turns: 0, since: now, turned: now, lasting };
};

export const endStroke = () => (stroke = null);

// 'caress' once per stroke, when it becomes one, and 'long' once if it goes on; null otherwise.
export const moveStroke = x => {
    if (!stroke) return null;
    const now = Date.now();
    if (now - stroke.turned > REST_MS) Object.assign(stroke, { since: now, turned: now });

    const step = x - stroke.x;
    const way = Math.sign(step);
    // Going on in the same direction moves the point to measure the way back from.
    if (way === stroke.way) stroke.x = x;
    else if (Math.abs(step) >= STRETCH_PX) {
        if (stroke.way) stroke.turns += 1;
        Object.assign(stroke, { way, x, turned: now });
    }

    if (stroke.turns < TURNS) return null;
    if (!stroke.caressed) {
        stroke.caressed = true;
        return 'caress';
    }
    if (stroke.long || now - stroke.since < stroke.lasting) return null;
    stroke.long = true;
    return 'long';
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
