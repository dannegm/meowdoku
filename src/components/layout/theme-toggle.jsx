import { MoonStarsIcon, SunIcon } from '@phosphor-icons/react';

import { useSettings } from '@/hooks/use-settings';
import { Button } from '@/ui/button';

export const ThemeToggle = () => {
    const [theme, setTheme] = useSettings('theme', 'dark');
    const isDark = theme === 'dark';

    return (
        <Button
            variant='secondary'
            size='icon'
            aria-label={isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
            onClick={() => setTheme(isDark ? 'light' : 'dark')}
        >
            {isDark ? <SunIcon weight='fill' /> : <MoonStarsIcon weight='fill' />}
        </Button>
    );
};
