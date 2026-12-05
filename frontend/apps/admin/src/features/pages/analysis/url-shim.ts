// yoastseo calls Node's legacy `url.parse` to tell internal from external links. Browsers have no `url`
// module (Vite replaces it with a stub that throws), so the admin's build points yoastseo's `url` here:
// the fields yoastseo reads, computed with the WHATWG URL parser.

export type ParsedUrl = {
    protocol: string | null;
    host: string | null;
    hostname: string | null;
    hash: string | null;
    pathname: string | null;
    href: string;
};

const SCHEME = /^[a-z][a-z0-9+.-]*:/i;

const relative = (input: string): ParsedUrl => {
    const hashAt = input.indexOf('#');
    const withoutHash = hashAt === -1 ? input : input.slice(0, hashAt);
    const pathname = withoutHash.split('?')[0] ?? '';
    return {
        protocol: null,
        host: null,
        hostname: null,
        hash: hashAt === -1 ? null : input.slice(hashAt),
        pathname: pathname || null,
        href: input,
    };
};

const fromUrl = (url: URL, protocol: string | null, href: string): ParsedUrl => ({
    protocol,
    host: url.host || null,
    hostname: url.hostname || null,
    hash: url.hash || null,
    pathname: url.pathname || null,
    href,
});

/** Like Node's `url.parse(input, false, slashesDenoteHost)` for the fields above. */
export const parse = (input: string, _parseQueryString = false, slashesDenoteHost = false): ParsedUrl => {
    const trimmed = input.trim();
    if (SCHEME.test(trimmed)) {
        try {
            const url = new URL(trimmed);
            return fromUrl(url, url.protocol, trimmed);
        } catch {
            return { ...relative(trimmed), protocol: SCHEME.exec(trimmed)?.[0].toLowerCase() ?? null };
        }
    }

    if (slashesDenoteHost && trimmed.startsWith('//')) {
        try {
            return fromUrl(new URL(`http:${trimmed}`), null, trimmed);
        } catch {
            return relative(trimmed);
        }
    }

    return relative(trimmed);
};

export default { parse };
