// Ported from ../filapp: eases to a position and gives up as soon as the user touches the page.
const EASE = 0.28;

const MAX_FRAMES = 90;
const USER_EVENTS = ['touchstart', 'wheel', 'pointerdown', 'keydown'];
const GESTURE_GRACE_MS = 80;

let frame = null;
let stop = null;

export const glideToY = target => {
    stop?.();

    let last = null;
    let frames = 0;

    const finish = () => {
        cancelAnimationFrame(frame);
        clearTimeout(arm);
        USER_EVENTS.forEach(name => window.removeEventListener(name, finish));
        stop = null;
    };
    stop = finish;
    const arm = setTimeout(
        () => USER_EVENTS.forEach(name => window.addEventListener(name, finish, { passive: true })),
        GESTURE_GRACE_MS,
    );

    const step = () => {
        const maxTop = document.documentElement.scrollHeight - window.innerHeight;
        const top = Math.min(maxTop, Math.max(0, target));
        const delta = top - window.scrollY;
        frames += 1;
        if (Math.abs(delta) < 1 || window.scrollY === last || frames > MAX_FRAMES) {
            window.scrollTo(0, top);
            finish();
            return;
        }
        last = window.scrollY;
        window.scrollTo(0, window.scrollY + delta * EASE);
        frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
};
