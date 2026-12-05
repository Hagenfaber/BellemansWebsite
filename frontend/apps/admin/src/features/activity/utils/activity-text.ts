import { localized } from '@/lib/i18n';

const nl = {
    heading: 'Recente activiteit',
    description: 'Wat er de laatste tijd aan de website veranderd is, en door wie.',
    empty: 'Er is nog geen activiteit. Zodra iemand iets aanmaakt, publiceert of verwijdert, verschijnt het hier.',
    loadFailed: 'De recente activiteit kon niet geladen worden.',
    /**
     * What the user did, per action code, read after their name: "Jonas heeft een pagina gepubliceerd".
     * Codes are matched ignoring case and the separators `.`, `-` and `_`.
     */
    actions: {
        'page.created': 'heeft een pagina aangemaakt',
        'page.draftSaved': 'heeft wijzigingen aan een pagina opgeslagen',
        'page.published': 'heeft een pagina gepubliceerd',
        'page.discarded': 'heeft de wijzigingen aan een pagina verworpen',
        'page.scheduled': 'heeft de publicatie van een pagina ingepland',
        'page.unscheduled': 'heeft een geplande publicatie geannuleerd',
        'page.scheduledPublishFailed': 'kon een geplande pagina niet publiceren',
        'page.deleted': 'heeft een pagina verwijderd',
        'page.duplicated': 'heeft een pagina gedupliceerd',
        'page.restored': 'heeft een eerdere versie van een pagina teruggezet',
        'page.reordered': 'heeft de volgorde van de pagina’s gewijzigd',
        'pages.reordered': 'heeft de volgorde van de pagina’s gewijzigd',
        'globals.published': 'heeft de algemene teksten gepubliceerd',
        'globals.discarded': 'heeft de wijzigingen aan de algemene teksten verworpen',
        'globals.restored': 'heeft een eerdere versie van de algemene teksten teruggezet',
        'media.uploaded': 'heeft een bestand geüpload',
        'media.updated': 'heeft een bestand in de mediabibliotheek bewerkt',
        'media.deleted': 'heeft een bestand verwijderd',
        'redirect.created': 'heeft een redirect toegevoegd',
        'redirect.updated': 'heeft een redirect gewijzigd',
        'redirect.deleted': 'heeft een redirect verwijderd',
        'language.created': 'heeft een taal toegevoegd',
        'language.updated': 'heeft een taal gewijzigd',
        'language.deleted': 'heeft een taal verwijderd',
        'language.defaultChanged': 'heeft de standaardtaal gewijzigd',
        'contact.retried': 'heeft een bericht opnieuw verstuurd',
        'contact.deleted': 'heeft een bericht verwijderd',
        'contactEmail.updated': 'heeft een e-mailsjabloon gewijzigd',
        'contactEmail.reset': 'heeft de standaardmelding hersteld',
        'contactEmail.tested': 'heeft een testmail gestuurd',
    } as Record<string, string>,
    /** An action code the admin does not know yet, with the code itself so nothing is hidden. */
    unknownAction: (code: string) => `voerde de actie “${code}” uit`,
    /** Who did it, for the users that are not a person. */
    users: {
        seed: 'De beginvulling',
        scheduler: 'De planner',
    } as Record<string, string>,
    someone: 'Iemand',
    targets: {
        globals: 'Algemene teksten',
        allPages: 'Alle pagina’s',
        untitled: '(zonder naam)',
    },
};

const en: typeof nl = {
    heading: 'Recent activity',
    description: 'What has changed on the website lately, and who changed it.',
    empty: 'There is no activity yet. As soon as someone creates, publishes or deletes something, it appears here.',
    loadFailed: 'The recent activity could not be loaded.',
    actions: {
        'page.created': 'created a page',
        'page.draftSaved': 'saved changes to a page',
        'page.published': 'published a page',
        'page.discarded': 'discarded the changes to a page',
        'page.scheduled': 'scheduled a page for publishing',
        'page.unscheduled': 'cancelled a scheduled publication',
        'page.scheduledPublishFailed': 'could not publish a scheduled page',
        'page.deleted': 'deleted a page',
        'page.duplicated': 'duplicated a page',
        'page.restored': 'restored an earlier version of a page',
        'page.reordered': 'changed the order of the pages',
        'pages.reordered': 'changed the order of the pages',
        'globals.published': 'published the site-wide texts',
        'globals.discarded': 'discarded the changes to the site-wide texts',
        'globals.restored': 'restored an earlier version of the site-wide texts',
        'media.uploaded': 'uploaded a file',
        'media.updated': 'edited a file in the media library',
        'media.deleted': 'deleted a file',
        'redirect.created': 'added a redirect',
        'redirect.updated': 'changed a redirect',
        'redirect.deleted': 'deleted a redirect',
        'language.created': 'added a language',
        'language.updated': 'changed a language',
        'language.deleted': 'deleted a language',
        'language.defaultChanged': 'changed the default language',
        'contact.retried': 'sent a message again',
        'contact.deleted': 'deleted a message',
        'contactEmail.updated': 'changed an email template',
        'contactEmail.reset': 'restored the default notification',
        'contactEmail.tested': 'sent a test email',
    },
    unknownAction: (code: string) => `performed the action “${code}”`,
    users: {
        seed: 'The initial content',
        scheduler: 'The scheduler',
    },
    someone: 'Someone',
    targets: {
        globals: 'Site-wide texts',
        allPages: 'All pages',
        untitled: '(untitled)',
    },
};

/** The texts of the activity feed. */
export const ACTIVITY_TEXT = localized({ nl, en });
