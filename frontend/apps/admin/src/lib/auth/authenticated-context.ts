import type { QueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/lib/query-keys';
import { fetchSiteConfig, type SiteConfig } from '@/lib/site-config';
import { redirectToLogin, resetLoginAttempts } from './login-redirect';
import { type Capability, hasCapability } from './roles';
import { fetchSession, type Session } from './session';

export type AuthContext = {
    session: Session;
    can: (capability: Capability) => boolean;
};

/** The login redirect was refused because the last ones came straight back without a session. */
export class LoginLoopError extends Error {
    constructor() {
        super('Signing in did not result in a session.');
        this.name = 'LoginLoopError';
    }
}

type LoadAuthenticatedContextOptions = {
    queryClient: QueryClient;
    /** Where the login should bring the user back: the location being navigated to. */
    returnUrl: string;
    getSession?: () => Promise<Session | null>;
    getConfig?: () => Promise<SiteConfig>;
    redirect?: (returnUrl: string) => boolean;
    /** Called once a session is confirmed, so the next expiry starts a fresh login budget. */
    onSignedIn?: () => void;
};

/** Never settles: the browser is leaving for the login, and nothing should render meanwhile. */
const leavingForLogin = () => new Promise<never>(() => undefined);

/**
 * Loads the session (and the site's runtime settings) through the BFF for every page under the
 * `_authenticated` layout. Without a session the browser goes to `/bff/login?returnUrl=…`, unless that
 * already failed several times in a row, in which case a {@link LoginLoopError} lets the error page
 * offer a manual retry.
 */
export const loadAuthenticatedContext = async ({
    queryClient,
    returnUrl,
    getSession = () => fetchSession(),
    getConfig = () => fetchSiteConfig(),
    redirect = redirectToLogin,
    onSignedIn = resetLoginAttempts,
}: LoadAuthenticatedContextOptions): Promise<{ auth: AuthContext; config: SiteConfig }> => {
    const [session, config] = await Promise.all([
        queryClient.fetchQuery({ queryKey: queryKeys.session, queryFn: getSession }),
        queryClient.fetchQuery({
            queryKey: queryKeys.siteConfig,
            queryFn: getConfig,
            staleTime: Number.POSITIVE_INFINITY,
        }),
    ]);
    if (session) {
        onSignedIn();
        return { auth: { session, can: (capability) => hasCapability(session.roles, capability) }, config };
    }

    queryClient.removeQueries({ queryKey: queryKeys.session });
    if (!redirect(returnUrl)) {
        throw new LoginLoopError();
    }

    return leavingForLogin();
};
