import {
    createRootRoute,
    createRoute,
    createRouter,
    Outlet,
    redirect,
} from '@tanstack/react-router';

import { AdminBadge } from '@/components/app/admin-badge';
import { AppUpdateBubble } from '@/components/app/app-update-bubble';
import { BOOK } from '@/constants/book';
import { DIRECT, trackVisit } from '@/helpers/tracking';
import { ThemeProvider } from '@/providers/theme-provider';
import { settings } from '@/services/settings';
import { AlbumPage } from '@/pages/album';
import { BotPage } from '@/pages/bot';
import { BookPage } from '@/pages/book';
import { CreditsPage } from '@/pages/credits';
import { DailyPage } from '@/pages/daily';
import { HomePage } from '@/pages/home';
import { LevelPage } from '@/pages/level';
import { NotFoundPage } from '@/pages/not-found';
import { SettingsPage } from '@/pages/settings';
import { StatsPage } from '@/pages/stats';
import { TutorialPage } from '@/pages/tutorial';

const rootRoute = createRootRoute({
    component: () => (
        <ThemeProvider>
            <Outlet />
            <AppUpdateBubble />
            <AdminBadge />
        </ThemeProvider>
    ),
    notFoundComponent: NotFoundPage,
});

const homeRoute = createRoute({ getParentRoute: () => rootRoute, path: '/', component: HomePage });
const levelRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/level/$id',
    validateSearch: search => (search.random ? { random: true } : {}),
    component: LevelPage,
});

const dailyRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/daily',
    component: DailyPage,
});

const settingsRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/settings',
    component: SettingsPage,
});

const tutorialRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/tutorial',
    component: TutorialPage,
});

const creditsRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/credits',
    component: CreditsPage,
});

const bookRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/book',
    component: BookPage,
});

const albumRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/album',
    component: AlbumPage,
});

// Tracked links, told apart by `t` (listed in constants/tracking.js). The visit is counted and the
// player goes home.
const qrRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/qr',
    beforeLoad: ({ search }) => {
        trackVisit(search.t ? String(search.t) : DIRECT);
        // Coming from the printed book opens its levels, for good, in this browser.
        if (search.t === 'b1') {
            settings.set('bookOwner', true);
            settings.set('homeTab', 'book');
        }
        throw redirect({ to: '/', replace: true });
    },
});

// The QR of the free sample: on to the shop, or to the book's page while there is no listing.
const getBookRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/getbook',
    beforeLoad: () => {
        trackVisit('gb');
        if (!BOOK.amazonUrl) throw redirect({ to: '/book', replace: true });
        window.location.replace(BOOK.amazonUrl);
        // Keeps the app blank while the shop loads.
        return new Promise(() => {});
    },
});

const statsRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/stats',
    component: StatsPage,
});

// The page bots get, to look at it from a normal browser.
const botRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/bot',
    component: BotPage,
});

const routeTree = rootRoute.addChildren([
    homeRoute,
    levelRoute,
    dailyRoute,
    settingsRoute,
    creditsRoute,
    bookRoute,
    albumRoute,
    tutorialRoute,
    qrRoute,
    getBookRoute,
    statsRoute,
    botRoute,
]);

export const router = createRouter({
    routeTree,
    scrollRestoration: true,
    defaultViewTransition: true,
});
