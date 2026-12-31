import { isBotAgent } from '@/helpers/agents';
import { BotPage } from '@/pages/bot';
import { ThemeProvider } from '@/providers/theme-provider';

// Automated browsers and crawlers get a page of their own instead of the game.
export const BotGuard = ({ children }) => {
    if (navigator.webdriver || isBotAgent(navigator.userAgent)) {
        // The router brings the theme to the app; here it has to be set apart.
        return (
            <ThemeProvider>
                <BotPage />
            </ThemeProvider>
        );
    }
    return children;
};
