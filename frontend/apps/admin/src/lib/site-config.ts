import { BFF_ENDPOINTS } from '@/lib/auth/bff-endpoints';

/** The site-specific settings the BFF hands the SPA at runtime, so one admin build serves every site. */
export type SiteConfig = {
    /** The public website's origin, without a trailing slash: links and the live preview. */
    websiteUrl: string;
};

/** Used when the BFF does not answer (e.g. an older BFF): the local development website. */
export const FALLBACK_SITE_CONFIG: SiteConfig = { websiteUrl: 'http://localhost:3000' };

const isHttpUrl = (value: unknown): value is string => {
    if (typeof value !== 'string') {
        return false;
    }

    try {
        return ['http:', 'https:'].includes(new URL(value).protocol);
    } catch {
        return false;
    }
};

/** Reads `GET /bff/config`; anything unusable falls back to the development defaults rather than failing. */
export const fetchSiteConfig = async (fetcher: typeof fetch = fetch): Promise<SiteConfig> => {
    try {
        const response = await fetcher(BFF_ENDPOINTS.config, { headers: { Accept: 'application/json' } });
        const body = response.ok ? ((await response.json()) as Partial<SiteConfig>) : {};
        return isHttpUrl(body.websiteUrl) ? { websiteUrl: body.websiteUrl.replace(/\/+$/, '') } : FALLBACK_SITE_CONFIG;
    } catch {
        return FALLBACK_SITE_CONFIG;
    }
};
