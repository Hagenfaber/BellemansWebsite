import { localized } from '@/lib/i18n';

const nl = {
    heading: 'Overzicht',
    welcome: (name: string) => `Welkom${name ? `, ${name}` : ''}. Hier beheer je de inhoud van je website.`,
    publishDelay: 'Wijzigingen worden automatisch bewaard als concept en staan op de website zodra je ze publiceert.',
    viewWebsite: 'Website bekijken',
    languages: {
        heading: 'Talen en vertaling',
        description: 'Hoeveel inhoud er per taal ingevuld is.',
        manage: 'Talen beheren',
        loadFailed: 'De talen konden niet geladen worden.',
    },
    pages: {
        heading: "Pagina's",
        description: 'De stand van elke pagina. Kies er een om ze te bewerken.',
        all: "Alle pagina's",
        count: (count: number, label: string) => `${count} ${label.toLowerCase()}`,
        edit: (title: string) => `${title} bewerken`,
        loadFailed: "De pagina's konden niet geladen worden.",
    },
};

const en: typeof nl = {
    heading: 'Overview',
    welcome: (name: string) => `Welcome${name ? `, ${name}` : ''}. Manage your website's content here.`,
    publishDelay: 'Changes are kept automatically as a draft and appear on the website once you publish them.',
    viewWebsite: 'View website',
    languages: {
        heading: 'Languages and translation',
        description: 'How much content has been filled in for each language.',
        manage: 'Manage languages',
        loadFailed: 'The languages could not be loaded.',
    },
    pages: {
        heading: 'Pages',
        description: 'Where each page stands. Pick one to edit it.',
        all: 'All pages',
        count: (count: number, label: string) => `${count} ${label.toLowerCase()}`,
        edit: (title: string) => `Edit ${title}`,
        loadFailed: 'The pages could not be loaded.',
    },
};

/** The texts of the dashboard. */
export const DASHBOARD_TEXT = localized({ nl, en });
