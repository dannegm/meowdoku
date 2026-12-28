import { createRootRoute, createRoute, createRouter, Outlet } from '@tanstack/react-router';

import { ThemeProvider } from '@/providers/theme-provider';
import { HomePage } from '@/pages/home';
import { LevelPage } from '@/pages/level';
import { NotFoundPage } from '@/pages/not-found';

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
    component: LevelPage,
});

const routeTree = rootRoute.addChildren([homeRoute, levelRoute]);

export const router = createRouter({
    routeTree,
    scrollRestoration: true,
    defaultViewTransition: true,
});
