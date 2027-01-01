import { useEffect, useState } from 'react';

import { currentTopOf } from '@/helpers/scroll';

const THRESHOLD = 8;
const CURRENT_MARGIN = 80;

// Ported from ../filapp: whether a scroll box can still go up or down, and
// on which side of the current section it is.
export const useScrollEdges = $scroller => {
    const [edges, setEdges] = useState({
        canScrollUp: false,
        canScrollDown: false,
        isPastCurrent: false,
        isBeforeCurrent: false,
    });

    useEffect(() => {
        const element = $scroller.current;
        let frame = null;

        const update = () => {
            frame = null;
            const { scrollTop, scrollHeight, clientHeight } = element;
            const currentTop = currentTopOf(element);
            const isPastCurrent = currentTop !== null && scrollTop > currentTop + CURRENT_MARGIN;
            const isBeforeCurrent = currentTop !== null && scrollTop < currentTop - CURRENT_MARGIN;
            const next = {
                canScrollUp: scrollTop > THRESHOLD || isPastCurrent,
                canScrollDown:
                    scrollHeight - (scrollTop + clientHeight) > THRESHOLD || isBeforeCurrent,
                isPastCurrent,
                isBeforeCurrent,
            };

            setEdges(prev =>
                Object.keys(next).every(key => prev[key] === next[key]) ? prev : next,
            );
        };
        const schedule = () => {
            frame ??= requestAnimationFrame(update);
        };

        update();
        element.addEventListener('scroll', schedule, { passive: true });
        window.addEventListener('resize', schedule);
        const observer = new ResizeObserver(schedule);
        observer.observe(element.firstElementChild);

        return () => {
            if (frame) cancelAnimationFrame(frame);
            element.removeEventListener('scroll', schedule);
            window.removeEventListener('resize', schedule);
            observer.disconnect();
        };
    }, [$scroller]);

    return edges;
};
