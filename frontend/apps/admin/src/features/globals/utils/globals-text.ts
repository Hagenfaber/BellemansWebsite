import { localized } from '@/lib/i18n';

const nl = {
    heading: 'Algemene teksten',
    screens: {
        texts: {
            title: 'Algemene teksten',
            intro: 'Teksten die op elke pagina terugkomen: menu, footer, foutpagina, SEO en statistieken.',
        },
        theme: {
            title: 'Huisstijl',
            intro: 'Kleuren, lettertypes, hoeken en logo van de website. Het voorbeeld toont meteen het resultaat.',
        },
        organization: {
            title: 'Bedrijfsgegevens',
            intro: 'Naam, contactgegevens en vestigingen. Ze verschijnen op de website en helpen zoekmachines je te vinden.',
        },
    },
    scope: 'Algemene teksten',
    empty: 'De sectiebibliotheek bevat geen velden voor dit scherm.',
    loadFailed: 'De algemene teksten konden niet geladen worden.',
    previewPage: 'Voorbeeld van de homepagina',
    publish: {
        open: 'Publiceren',
        title: 'Wijzigingen publiceren?',
        description: 'Deze wijzigingen gelden voor de hele website, binnen 30 seconden.',
        changes: (count: number) => (count === 1 ? '1 wijziging' : `${count} wijzigingen`),
        nothing: 'Er is niets nieuws om te publiceren.',
        blocked: 'Eerst nog in orde brengen:',
        confirm: 'Publiceren',
        pending: 'Publiceren…',
        done: 'Gepubliceerd. De website toont de wijzigingen binnen 30 seconden.',
        saveFirst: 'De laatste wijzigingen konden niet opgeslagen worden. Probeer eerst opnieuw op te slaan.',
    },
    discard: {
        open: 'Wijzigingen weggooien',
        title: 'Wijzigingen weggooien?',
        description:
            'Het concept wordt teruggezet naar de gepubliceerde versie, voor alle schermen van de algemene teksten.',
        confirm: 'Weggooien',
        pending: 'Bezig…',
        done: 'De wijzigingen zijn weggegooid.',
    },
    versions: {
        open: 'Versies',
        title: 'Versies van de algemene teksten',
        intro: 'Bij elke publicatie wordt een versie bewaard. Kies een versie om het verschil met het concept te zien.',
        empty: 'Nog geen versies.',
        version: (number: number) => `Versie ${number}`,
        publishedBy: (when: string, by: string) => `${when} door ${by}`,
        restore: 'Deze versie terugzetten',
        restoring: 'Terugzetten…',
        restored: (number: number) => `Versie ${number} staat nu in het concept.`,
    },
};

const en: typeof nl = {
    heading: 'Site-wide texts',
    screens: {
        texts: {
            title: 'Site-wide texts',
            intro: 'Texts that appear on every page: menu, footer, error page, SEO and analytics.',
        },
        theme: {
            title: 'Brand style',
            intro: "The website's colours, fonts, corners and logo. The preview shows the result right away.",
        },
        organization: {
            title: 'Business details',
            intro: 'Name, contact details and locations. They appear on the website and help search engines find you.',
        },
    },
    scope: 'Site-wide texts',
    empty: 'The section library has no fields for this screen.',
    loadFailed: 'The site-wide texts could not be loaded.',
    previewPage: 'Preview of the home page',
    publish: {
        open: 'Publish',
        title: 'Publish changes?',
        description: 'These changes apply to the whole website, within 30 seconds.',
        changes: (count: number) => (count === 1 ? '1 change' : `${count} changes`),
        nothing: 'There is nothing new to publish.',
        blocked: 'Fix these first:',
        confirm: 'Publish',
        pending: 'Publishing…',
        done: 'Published. The website shows the changes within 30 seconds.',
        saveFirst: 'The latest changes could not be saved. Try saving again first.',
    },
    discard: {
        open: 'Discard changes',
        title: 'Discard changes?',
        description: 'The draft goes back to the published version, for every screen of the site-wide texts.',
        confirm: 'Discard',
        pending: 'Working…',
        done: 'The changes have been discarded.',
    },
    versions: {
        open: 'Versions',
        title: 'Versions of the site-wide texts',
        intro: 'Every publication keeps a version. Pick one to see how it differs from the draft.',
        empty: 'No versions yet.',
        version: (number: number) => `Version ${number}`,
        publishedBy: (when: string, by: string) => `${when} by ${by}`,
        restore: 'Restore this version',
        restoring: 'Restoring…',
        restored: (number: number) => `Version ${number} is now in the draft.`,
    },
};

/** The texts of the globals screens. */
export const GLOBALS_TEXT = localized({ nl, en });
