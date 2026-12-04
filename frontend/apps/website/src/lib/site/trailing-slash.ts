const ROOT_PATH = '/';

/** Permanent, and unlike 301 it keeps the method of a non-GET request. */
export const TRAILING_SLASH_STATUS = 308;

/**
 * The canonical location for a URL whose path ends in a slash (`/over/?x=1` → `/over?x=1`), or undefined when
 * the path is already canonical. `/` is left alone. Repeated leading slashes collapse to one, so a path such as
 * `//evil.example/` can never become a protocol-relative redirect to another host.
 */
export const trailingSlashLocation = (url: URL): string | undefined => {
    if (url.pathname === ROOT_PATH || !url.pathname.endsWith('/')) {
        return undefined;
    }

    const trimmed = url.pathname.replace(/\/+$/, '').replace(/^\/+/, '/');
    return `${trimmed || ROOT_PATH}${url.search}`;
};
