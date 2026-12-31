import { useEffect, useState } from 'react';

const THRESHOLD = 240;

// Ported from ../filapp: whether a scroll box is far enough from its top and from its bottom.
export const useScrollEdges = $scroller => {
    const [edges, setEdges] = useState({ canScrollUp: false, canScrollDown: false });

    useEffect(() => {
        const element = $scroller.current;
        let frame = null;

        const update = () => {
            frame = null;
            const { scrollTop, scrollHeight, clientHeight } = element;
            const canScrollUp = scrollTop > THRESHOLD;
            const canScrollDown = scrollHeight - (scrollTop + clientHeight) > THRESHOLD;

            setEdges(prev =>
                prev.canScrollUp === canScrollUp && prev.canScrollDown === canScrollDown
                    ? prev
                    : { canScrollUp, canScrollDown },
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
