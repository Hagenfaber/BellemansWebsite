import { PAGES_TEXT } from './pages-text';

type LocalizedLabels = Record<string, { navigationLabel?: string | null; slug?: string | null } | undefined>;

/** A page's name in the admin: its menu label in the default language, else its slug. */
export const pageTitle = (page: { isHome: boolean; localized: LocalizedLabels }, defaultLanguage: string): string => {
    const localized = page.localized[defaultLanguage];
    if (localized?.navigationLabel) {
        return localized.navigationLabel;
    }

    if (page.isHome) {
        return PAGES_TEXT.overview.home;
    }

    return localized?.slug || PAGES_TEXT.builder.untitled;
};
