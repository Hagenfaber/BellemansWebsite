import type { GlobalsDocument } from '@/features/editor/types';

/** The globals the admin shows as the site's identity (CONTRACT-v3: no client values in code). */
export const BRANDING_FIELDS = { name: 'siteName', logo: 'logo' } as const;

export type SiteBranding = { name?: string; logoMediaId?: string };

const isObject = (value: unknown): value is Record<string, unknown> =>
    typeof value === 'object' && value !== null && !Array.isArray(value);

/** A value that may be a language map: the language's, else the first one present. */
const inLanguage = (value: unknown, language: string): unknown => {
    if (!isObject(value) || 'mediaId' in value) {
        return value;
    }

    return value[language] ?? Object.values(value)[0];
};

/** The site's name and logo from the globals, in the default language; empty when not set. */
export const siteBranding = (document: GlobalsDocument | null | undefined, language: string): SiteBranding => {
    if (!document) {
        return {};
    }

    const name = inLanguage(document.values[BRANDING_FIELDS.name], language);
    const logo = inLanguage(document.values[BRANDING_FIELDS.logo], language);
    return {
        name: typeof name === 'string' && name.trim() ? name.trim() : undefined,
        logoMediaId: isObject(logo) && typeof logo.mediaId === 'string' ? logo.mediaId : undefined,
    };
};
