import type { RedirectRouteResolution, RouteResolution } from './types';

const MOVED_PERMANENTLY = 301;
const FOUND = 302;

/** The `kind` discriminator is optional in the generated types, so narrowing needs this guard. */
export const isRedirectResolution = (resolution: RouteResolution): resolution is RedirectRouteResolution =>
    resolution.kind === 'redirect';

/** The redirect's status as the router needs it; the API may send it as a number or a numeric string. */
export const redirectStatus = (statusCode: number | string): 301 | 302 =>
    Number(statusCode) === FOUND ? FOUND : MOVED_PERMANENTLY;
