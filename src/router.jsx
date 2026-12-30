import { createRootRoute, createRoute, createRouter, Outlet } from '@tanstack/react-router';

import { AppUpdateBubble } from '@/components/app/app-update-bubble';
import { ThemeProvider } from '@/providers/theme-provider';
import { AlbumPage } from '@/pages/album';
import { BookPage } from '@/pages/book';
import { CreditsPage } from '@/pages/credits';
import { DailyPage } from '@/pages/daily';
import { HomePage } from '@/pages/home';
import { LevelPage } from '@/pages/level';
import { NotFoundPage } from '@/pages/not-found';
import { SettingsPage } from '@/pages/settings';

const rootRoute = createRootRoute({
    component: () => (
        <ThemeProvider>
            <Outlet />
            <AppUpdateBubble />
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

const routeTree = rootRoute.addChildren([
    homeRoute,
    levelRoute,
    dailyRoute,
    settingsRoute,
    creditsRoute,
    bookRoute,
    albumRoute,
]);

export const router = createRouter({
    routeTree,
    scrollRestoration: true,
    defaultViewTransition: true,
});
