import { localized } from '@/lib/i18n';

const nl = {
    mainMenu: 'Hoofdmenu',
    openMenu: 'Menu openen',
    closeMenu: 'Menu sluiten',
    skipToContent: 'Naar de inhoud',
    overview: 'Overzicht',
    website: 'Website',
    pages: "Pagina's",
    blog: 'Blog',
    globals: 'Algemene teksten',
    theme: 'Huisstijl',
    organization: 'Bedrijfsgegevens',
    media: 'Media',
    messages: 'Berichten',
    emailTemplates: 'E-mailsjablonen',
    settings: 'Instellingen',
    languages: 'Talen',
    redirects: 'Redirects',
    roles: {
        admin: 'Beheerder',
        editor: 'Redacteur',
        none: 'Geen rol',
    },
};

const en: typeof nl = {
    mainMenu: 'Main menu',
    openMenu: 'Open menu',
    closeMenu: 'Close menu',
    skipToContent: 'Skip to content',
    overview: 'Overview',
    website: 'Website',
    pages: 'Pages',
    blog: 'Blog',
    globals: 'Site-wide texts',
    theme: 'Brand style',
    organization: 'Business details',
    media: 'Media',
    messages: 'Messages',
    emailTemplates: 'Email templates',
    settings: 'Settings',
    languages: 'Languages',
    redirects: 'Redirects',
    roles: {
        admin: 'Administrator',
        editor: 'Editor',
        none: 'No role',
    },
};

/** The texts of the shell: header, navigation and account. */
export const NAVIGATION_TEXT = localized({ nl, en });
