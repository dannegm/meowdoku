import { createRootRoute, createRoute, createRouter, Outlet } from '@tanstack/react-router';

import { ThemeProvider } from '@/providers/theme-provider';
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

const bookRoute = createRoute({ getParentRoute: () => rootRoute, path: '/book', component: BookPage });

const routeTree = rootRoute.addChildren([
    homeRoute,
    levelRoute,
    dailyRoute,
    settingsRoute,
    creditsRoute,
    bookRoute,
]);

export const router = createRouter({
    routeTree,
    scrollRestoration: true,
    defaultViewTransition: true,
});
