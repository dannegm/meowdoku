import { useEffect, useState } from 'react';

const THRESHOLD = 240;

// Ported from ../filapp: whether the page is far enough from its top and from its bottom.
export const useScrollEdges = () => {
    const [edges, setEdges] = useState({ canScrollUp: false, canScrollDown: false });

    useEffect(() => {
        let frame = null;

        const update = () => {
            frame = null;
            const { scrollY, innerHeight } = window;
            const total = document.documentElement.scrollHeight;
            const canScrollUp = scrollY > THRESHOLD;
            const canScrollDown = total - (scrollY + innerHeight) > THRESHOLD;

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
        window.addEventListener('scroll', schedule, { passive: true });
        window.addEventListener('resize', schedule);
        const observer = new ResizeObserver(schedule);
        observer.observe(document.body);

        return () => {
            if (frame) cancelAnimationFrame(frame);
            window.removeEventListener('scroll', schedule);
            window.removeEventListener('resize', schedule);
            observer.disconnect();
        };
    }, []);

    return edges;
};
