import { createContext, useCallback, useContext, useLayoutEffect, useRef, useState } from 'react';
import { Dialog as DialogPrimitive } from '@base-ui/react/dialog';

// Ported from `../pinia`: a bottom sheet on Base UI's Dialog with its own drag to dismiss.

// A released drag past this share of the sheet's height, or this fast (px/ms), dismisses it.
const CLOSE_DISTANCE = 0.35;
const CLOSE_VELOCITY = 0.5;
const TOUCH_DRAG_START = 6;
const POINTER_DRAG_START = 10;

// Where a drag belongs to the content, not to the sheet.
const OWN_GESTURE = '[data-base-ui-swipe-ignore], input, textarea';

const DrawerContext = createContext({ dismissible: true, close: () => {} });

// A vertically scrolled ancestor keeps the drag until it reaches its top.
const scrollableAncestor = (node, boundary) => {
    let element = node;
    while (element && element !== boundary) {
        if (element.scrollHeight > element.clientHeight) {
            const { overflowY } = getComputedStyle(element);
            if (overflowY === 'auto' || overflowY === 'scroll') return element;
        }
        element = element.parentElement;
    }
    return null;
};

// Written to the node, so dragging never re-renders.
const follow = (popup, deltaY) => {
    popup.style.transition = 'none';
    popup.style.setProperty('--drawer-drag-y', `${Math.max(0, deltaY)}px`);
};

const settle = (popup, deltaY, velocity, close) => {
    popup.style.transition = '';
    popup.style.setProperty('--drawer-drag-y', '0px');
    const { height } = popup.getBoundingClientRect();
    if (deltaY > height * CLOSE_DISTANCE || velocity > CLOSE_VELOCITY) close();
};

const track = (drag, y, time) => {
    const elapsed = time - drag.lastT;
    if (elapsed > 0) drag.velocity = (y - drag.lastY) / elapsed;
    drag.lastY = y;
    drag.lastT = time;
};

const startDrag = (y, time, scrollable) => ({
    startY: y,
    lastY: y,
    lastT: time,
    velocity: 0,
    dragging: false,
    scrollable,
});

// Pointer events can't do this on touch: the browser claims a vertical pan and cancels the
// pointer. A non-passive `touchmove` can stop that pan and move the sheet instead.
const attachTouchDrag = (popup, close) => {
    let drag = null;

    const start = event => {
        drag = null;
        if (event.touches.length !== 1) return;
        if (event.target.closest(`${OWN_GESTURE}, [data-slot=drawer-handle]`)) return;
        drag = startDrag(
            event.touches[0].clientY,
            event.timeStamp,
            scrollableAncestor(event.target, popup),
        );
    };

    const move = event => {
        if (!drag) return;
        const y = event.touches[0].clientY;

        if (!drag.dragging) {
            if (drag.scrollable?.scrollTop > 0 || y <= drag.startY) {
                drag.startY = y;
                return;
            }
            if (!event.cancelable) return;
            event.preventDefault();
            if (y - drag.startY < TOUCH_DRAG_START) return;
            drag.dragging = true;
        }

        event.preventDefault();
        track(drag, y, event.timeStamp);
        follow(popup, y - drag.startY);
    };

    const end = () => {
        const current = drag;
        drag = null;
        if (!current?.dragging) return;
        settle(popup, current.lastY - current.startY, current.velocity, close);
    };

    popup.addEventListener('touchstart', start, { passive: true });
    popup.addEventListener('touchmove', move, { passive: false });
    popup.addEventListener('touchend', end);
    popup.addEventListener('touchcancel', end);

    return () => {
        popup.removeEventListener('touchstart', start);
        popup.removeEventListener('touchmove', move);
        popup.removeEventListener('touchend', end);
        popup.removeEventListener('touchcancel', end);
    };
};

// Mouse and pen on the content, and any pointer on the handle. `threshold` 0 is the handle: it
// takes the pointer right away. The content waits, so a plain click still gets through.
const usePointerDrag = ($popup, close, threshold) => {
    const $drag = useRef(null);

    const onPointerDown = event => {
        if (!$popup.current) return;

        if (threshold > 0) {
            if (event.pointerType === 'touch' || event.target.closest(OWN_GESTURE)) return;
        } else {
            event.stopPropagation();
            event.currentTarget.setPointerCapture(event.pointerId);
        }

        $drag.current = startDrag(
            event.clientY,
            event.timeStamp,
            threshold > 0 ? scrollableAncestor(event.target, $popup.current) : null,
        );
        $drag.current.dragging = threshold === 0;
    };

    const onPointerMove = event => {
        const drag = $drag.current;
        if (!drag || !$popup.current) return;
        const deltaY = event.clientY - drag.startY;

        if (!drag.dragging) {
            if (drag.scrollable?.scrollTop > 0 || deltaY < threshold) return;
            drag.dragging = true;
            event.currentTarget.setPointerCapture(event.pointerId);
        }

        event.preventDefault();
        track(drag, event.clientY, event.timeStamp);
        follow($popup.current, deltaY);
    };

    const onPointerUp = event => {
        const drag = $drag.current;
        $drag.current = null;
        if (!drag?.dragging || !$popup.current) return;
        settle($popup.current, event.clientY - drag.startY, drag.velocity, close);
    };

    return { onPointerDown, onPointerMove, onPointerUp, onPointerCancel: onPointerUp };
};

// `dismissible={false}`: no swipe, outside press or Escape; only its own buttons close it.
export const Drawer = ({ open: openProp, onOpenChange, dismissible = true, ...props }) => {
    const [internalOpen, setInternalOpen] = useState(false);
    const open = openProp ?? internalOpen;

    const handleOpenChange = (next, details) => {
        if (!next && !dismissible && details?.reason === 'escape-key') return details.cancel();
        if (openProp === undefined) setInternalOpen(next);
        onOpenChange?.(next, details);
    };

    return (
        <DrawerContext.Provider value={{ dismissible, close: () => handleOpenChange(false) }}>
            <DialogPrimitive.Root
                open={open}
                onOpenChange={handleOpenChange}
                disablePointerDismissal={!dismissible}
                {...props}
            />
        </DrawerContext.Provider>
    );
};

export const DrawerTrigger = DialogPrimitive.Trigger;

const DrawerHandle = ({ $popup }) => {
    const { close } = useContext(DrawerContext);
    const handlers = usePointerDrag($popup, close, 0);

    return (
        <div
            role='presentation'
            data-slot='drawer-handle'
            className='flex shrink-0 cursor-grab touch-none justify-center pt-4 pb-4 active:cursor-grabbing'
            {...handlers}
        >
            <div className='h-1.5 w-12 rounded-full bg-muted' />
        </div>
    );
};

export const DrawerContent = ({ title, description, art, children }) => {
    const { dismissible, close } = useContext(DrawerContext);
    const $popup = useRef(null);
    const $close = useRef(close);
    const $cleanup = useRef(null);
    const contentHandlers = usePointerDrag($popup, close, POINTER_DRAG_START);

    useLayoutEffect(() => {
        $close.current = close;
    });

    const popupRef = useCallback(
        node => {
            $cleanup.current?.();
            $popup.current = node;
            $cleanup.current =
                node && dismissible ? attachTouchDrag(node, () => $close.current()) : null;
        },
        [dismissible],
    );

    return (
        <DialogPrimitive.Portal>
            <DialogPrimitive.Backdrop className='fixed inset-0 z-50 bg-black/60 duration-300 data-closed:animate-out data-closed:fade-out-0 data-open:animate-in data-open:fade-in-0' />
            <DialogPrimitive.Popup
                ref={popupRef}
                style={{ '--drawer-drag-y': '0px' }}
                className='fixed inset-x-0 bottom-0 z-50 flex max-h-[90dvh] translate-y-(--drawer-drag-y) flex-col rounded-t-[2.5rem] bg-card outline-none transition-transform duration-300 ease-out data-closed:animate-out data-closed:slide-out-to-bottom data-open:animate-in data-open:slide-in-from-bottom'
                {...(dismissible ? contentHandlers : null)}
            >
                {dismissible && <DrawerHandle $popup={$popup} />}
                <div className='min-h-0 overflow-y-auto overscroll-contain px-6 pb-[max(2rem,env(safe-area-inset-bottom))] first:pt-6'>
                    {art && <div className='mb-3 flex justify-center'>{art}</div>}
                    <DialogPrimitive.Title className='mb-3 text-center font-heading text-xl font-semibold'>
                        {title}
                    </DialogPrimitive.Title>
                    {description && (
                        <DialogPrimitive.Description className='mb-5 text-center text-muted-foreground'>
                            {description}
                        </DialogPrimitive.Description>
                    )}
                    {children}
                </div>
            </DialogPrimitive.Popup>
        </DialogPrimitive.Portal>
    );
};
