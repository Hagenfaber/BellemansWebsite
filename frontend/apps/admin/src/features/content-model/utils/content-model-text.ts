import { localized } from '@/lib/i18n';
import type { SectionCategory } from '../types';

const nl = {
    categories: {
        hero: 'Openingsbanners',
        content: 'Inhoud',
        media: 'Media',
        conversion: 'Oproepen tot actie',
        contact: 'Contact',
        article: 'Artikels',
    } satisfies Record<SectionCategory, string>,
    /** Field groups the section library uses (`group`); an unknown group shows its own name. */
    groups: {
        general: 'Algemeen',
        theme: 'Huisstijl',
        organization: 'Bedrijfsgegevens',
        navigation: 'Menu',
        footer: 'Footer',
        notFound: 'Foutpagina',
        contact: 'Contact',
        seo: 'SEO',
        analytics: 'Statistieken',
        llms: 'llms.txt',
    } as Record<string, string>,
    unknownSection: (type: string) => `Onbekend sectietype "${type}"`,
    loadFailed: 'De sectiebibliotheek kon niet geladen worden.',
};

const en: typeof nl = {
    categories: {
        hero: 'Hero banners',
        content: 'Content',
        media: 'Media',
        conversion: 'Calls to action',
        contact: 'Contact',
        article: 'Articles',
    },
    groups: {
        general: 'General',
        theme: 'Brand style',
        organization: 'Business details',
        navigation: 'Menu',
        footer: 'Footer',
        notFound: 'Error page',
        contact: 'Contact',
        seo: 'SEO',
        analytics: 'Analytics',
        llms: 'llms.txt',
    },
    unknownSection: (type: string) => `Unknown section type "${type}"`,
    loadFailed: 'The section library could not be loaded.',
};

/** The texts of the section library. */
export const CONTENT_MODEL_TEXT = localized({ nl, en });

/** A field group's name; an unknown group shows its own key with a capital. */
export const groupLabel = (group: string): string =>
    CONTENT_MODEL_TEXT.groups[group] ?? `${group.charAt(0).toUpperCase()}${group.slice(1)}`;
