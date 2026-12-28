import { useEffect } from 'react';

import { useSettings } from '@/hooks/use-settings';

export const ThemeProvider = ({ children }) => {
    const [theme] = useSettings('theme', 'dark');

    useEffect(() => {
        const isDark = theme === 'dark';
        document.documentElement.classList.toggle('dark', isDark);
        document.documentElement.classList.toggle('light', !isDark);
        document
            .querySelector('meta[name="theme-color"]')
            ?.setAttribute('content', isDark ? '#141218' : '#f6efe4');
    }, [theme]);

    return children;
};
