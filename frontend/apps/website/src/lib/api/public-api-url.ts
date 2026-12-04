/** Where Brickhouse.Public.Api listens in local development. */
export const DEFAULT_PUBLIC_API_URL = 'http://localhost:5101';

/** The Public API base URL from `PUBLIC_API_URL`, without a trailing slash. */
export const resolvePublicApiUrl = (env: NodeJS.ProcessEnv = process.env): string =>
    (env.PUBLIC_API_URL || DEFAULT_PUBLIC_API_URL).replace(/\/+$/, '');
