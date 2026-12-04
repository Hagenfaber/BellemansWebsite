import { DEFAULT_SITE_URL } from './site-constants';

/** The public origin for canonical URLs, alternates and the sitemap, from `SITE_URL`, without a trailing slash. */
export const getSiteUrl = (env: NodeJS.ProcessEnv = process.env): string =>
    (env.SITE_URL || DEFAULT_SITE_URL).replace(/\/+$/, '');
