import { createRouter } from '@tanstack/react-router';
import { NotFoundScreen, PendingScreen, RouteErrorScreen } from '@/components/feedback';
import { createApiClient } from '@/lib/api/client';
import { createAppQueryClient } from '@/lib/query-client';
import { routeTree } from './routeTree.gen';

/**
 * No preloading: a preload runs the `_authenticated` guard, and a guard that finds no session sends
 * the browser to the login; a hover must never do that.
 */
export function getRouter() {
    return createRouter({
        routeTree,
        scrollRestoration: true,
        defaultErrorComponent: RouteErrorScreen,
        defaultNotFoundComponent: NotFoundScreen,
        defaultPendingComponent: PendingScreen,
        context: {
            apiClient: createApiClient(),
            queryClient: createAppQueryClient(),
        },
    });
}

declare module '@tanstack/react-router' {
    interface Register {
        router: ReturnType<typeof getRouter>;
    }
}
