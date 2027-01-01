// Ported from ../filapp: eases to a position and gives up as soon as the user touches the page.
const EASE = 0.28;

const MAX_FRAMES = 90;
const USER_EVENTS = ['touchstart', 'wheel', 'pointerdown', 'keydown'];
const GESTURE_GRACE_MS = 80;

let frame = null;
let stop = null;

// Where the scroll box has to be for the section of the level to play to sit at its top, or null.
export const currentTopOf = element => {
    const target = element.querySelector('[data-current-section]');
    if (!target) return null;

    const offset = target.getBoundingClientRect().top - element.getBoundingClientRect().top;
    // The last sections can't reach the top: the end of the list is as close as they get.
    return Math.min(element.scrollTop + offset, element.scrollHeight - element.clientHeight);
};

export const glideToY = (element, target) => {
    stop?.();

    let last = null;
    let frames = 0;

    const finish = () => {
        cancelAnimationFrame(frame);
        element.style.overflowY = '';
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
        element.style.overflowY = '';
        const maxTop = element.scrollHeight - element.clientHeight;
        const top = Math.min(maxTop, Math.max(0, target));
        const delta = top - element.scrollTop;
        frames += 1;
        if (Math.abs(delta) < 1 || element.scrollTop === last || frames > MAX_FRAMES) {
            element.scrollTop = top;
            finish();
            return;
        }
        last = element.scrollTop;
        element.scrollTop += delta * EASE;
        frame = requestAnimationFrame(step);
    };
    // iOS keeps its momentum scroll going and fights this one, leaving the page blank. Taking the
    // scroll away until the next frame stops it.
    element.style.overflowY = 'hidden';
    frame = requestAnimationFrame(step);
};
