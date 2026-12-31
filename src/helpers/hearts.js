const HEART = 'M12 21C5 16 2 12 2 8a5 5 0 0 1 10-2 5 5 0 0 1 10 2c0 4-3 8-10 13Z';
const COUNT = 7;

// Little hearts that float up from a drawing and remove themselves.
export const releaseHearts = ($art, duration) => {
    for (let index = 0; index < COUNT; index++) {
        const $heart = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        $heart.setAttribute('viewBox', '0 0 24 24');
        $heart.setAttribute('aria-hidden', 'true');
        $heart.innerHTML = `<path d="${HEART}" fill="#ff6f91"/>`;
        Object.assign($heart.style, {
            position: 'absolute',
            width: '1.1rem',
            height: '1.1rem',
            left: `${15 + Math.random() * 65}%`,
            top: '40%',
            pointerEvents: 'none',
            opacity: '0',
        });
        $art.parentElement.append($heart);

        const drift = (Math.random() - 0.5) * 2;
        $heart.animate(
            [
                { opacity: 0, transform: 'translate(0, 0) scale(0.3)' },
                { opacity: 1, offset: 0.2 },
                { opacity: 0, transform: `translate(${drift}rem, -4.5rem) scale(1.2)` },
            ],
            { duration: duration * 0.7, delay: (index / COUNT) * duration * 0.3 },
        ).onfinish = () => $heart.remove();
    }
};
