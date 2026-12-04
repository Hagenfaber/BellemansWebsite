import { SLUG_PATTERN } from '@/features/content-model/utils';

const MAX_SLUG_LENGTH = 80;

/** "Over mij & mijn aanpak" → "over-mij-mijn-aanpak": lowercase ASCII words joined by hyphens. */
export const slugify = (text: string): string =>
    text
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, MAX_SLUG_LENGTH)
        .replace(/-+$/g, '');

export type SlugProblem = 'empty' | 'invalid' | 'languageCode' | 'duplicate';

type SlugContext = {
    isHome: boolean;
    /** Every language code of the site: a slug may not look like a language prefix. */
    languageCodes: readonly string[];
    /** The slugs other pages use in the same language. */
    takenSlugs: readonly string[];
};

/** Why a slug cannot be used, or undefined when it can. The home page has the empty slug, and only it. */
export const slugProblem = (slug: string, context: SlugContext): SlugProblem | undefined => {
    if (context.isHome) {
        return slug === '' ? undefined : 'invalid';
    }

    if (slug === '') {
        return 'empty';
    }

    if (!SLUG_PATTERN.test(slug)) {
        return 'invalid';
    }

    if (context.languageCodes.some((code) => code.toLowerCase() === slug)) {
        return 'languageCode';
    }

    return context.takenSlugs.includes(slug) ? 'duplicate' : undefined;
};
