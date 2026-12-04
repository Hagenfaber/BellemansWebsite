import { useRouteContext } from '@tanstack/react-router';
import { FALLBACK_SITE_CONFIG, type SiteConfig } from './site-config';

/** The site's runtime settings, loaded with the session by the `_authenticated` layout. */
export const useSiteConfig = (): SiteConfig =>
    useRouteContext({ from: '/_authenticated' }).config ?? FALLBACK_SITE_CONFIG;
