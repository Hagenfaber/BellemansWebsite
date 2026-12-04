import type { QueryClient } from '@tanstack/react-query';
import type { ApiClient } from '@/lib/api/client';
import type { AuthContext } from '@/lib/auth/authenticated-context';
import type { SiteConfig } from '@/lib/site-config';

export type RouterContext = {
    apiClient: ApiClient;
    queryClient: QueryClient;
    /** Absent outside the `_authenticated` layout; that route's `beforeLoad` puts it here. */
    auth?: AuthContext;
    /** Set by the same `beforeLoad`: the site's runtime settings from the BFF. */
    config?: SiteConfig;
};
