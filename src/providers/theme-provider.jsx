import { useEffect, useLayoutEffect } from 'react';

import { CLASSIC } from '@/constants/palettes';
import { useSettings } from '@/hooks/use-settings';
import { applyPalette, hexesOf } from '@/helpers/palette';

export const ThemeProvider = ({ children }) => {
    const [theme] = useSettings('theme', 'dark');

    const [palette] = useSettings('palette', CLASSIC);
    const [custom] = useSettings('customPalette', null);

    // Before painting, so the board never shows up without its colors.
    useLayoutEffect(() => applyPalette(hexesOf(palette, custom)), [palette, custom]);

    useEffect(() => {
        const isDark = theme === 'dark';
        document.documentElement.classList.toggle('dark', isDark);
        document.documentElement.classList.toggle('light', !isDark);
        document
            .querySelector('meta[name="theme-color"]')
            ?.setAttribute('content', isDark ? '#22163a' : '#fbefe2');
    }, [theme]);

    return children;
};
