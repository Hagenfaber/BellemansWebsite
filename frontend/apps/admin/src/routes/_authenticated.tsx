import { createFileRoute, Outlet } from '@tanstack/react-router';
import { AppShell, NoAccessScreen } from '@/features/navigation/components';
import { loadAuthenticatedContext } from '@/lib/auth/authenticated-context';
import { useAuth } from '@/lib/auth/use-auth';

/**
 * The authenticated shell, mounted once for every page. Pathless, so no URL carries `_authenticated`.
 * `beforeLoad` loads the session from the BFF and, without one, sends the browser to the login with
 * the page being opened as its return URL; no page renders before that resolves.
 */
export const Route = createFileRoute('/_authenticated')({
    beforeLoad: ({ context, location }) =>
        loadAuthenticatedContext({ queryClient: context.queryClient, returnUrl: location.href }),
    component: AuthenticatedLayout,
});

function AuthenticatedLayout() {
    const { can } = useAuth();

    if (!can('editContent')) {
        return <NoAccessScreen />;
    }

    return (
        <AppShell>
            <Outlet />
        </AppShell>
    );
}
