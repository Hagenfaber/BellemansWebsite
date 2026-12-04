import type { Redirect } from '../types';

/** The redirects whose from or to path contains the search, ignoring case; all of them for an empty search. */
export const filterRedirects = (redirects: readonly Redirect[], search: string): Redirect[] => {
    const needle = search.trim().toLowerCase();
    if (!needle) {
        return [...redirects];
    }

    return redirects.filter(
        (redirect) =>
            redirect.fromPath.toLowerCase().includes(needle) || redirect.toPath.toLowerCase().includes(needle),
    );
};
