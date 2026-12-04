import { localized } from '@/lib/i18n';

const nl = {
    /** The product, as the admin calls itself; the site's own name comes from its globals. */
    title: 'Websitebeheer',
    documentTitle: (page: string, site?: string) => [page, site, 'Websitebeheer'].filter(Boolean).join(' · '),
    common: {
        cancel: 'Annuleren',
        close: 'Sluiten',
        retry: 'Opnieuw proberen',
        loading: 'Laden…',
        save: 'Opslaan',
    },
    session: {
        signOut: 'Uitloggen',
        signedInAs: 'Aangemeld als',
        loginLoopTitle: 'Aanmelden is niet gelukt',
        loginLoopDescription:
            'Na het aanmelden kwam er geen sessie tot stand. Controleer of je browser cookies toestaat en probeer het opnieuw.',
        signInAgain: 'Opnieuw aanmelden',
        noAccessTitle: 'Geen toegang',
        noAccessDescription:
            'Je account heeft geen rol voor het websitebeheer. Vraag een beheerder om je de rol content-editor te geven.',
    },
    uiLanguage: {
        label: 'Taal van het beheer',
        names: { nl: 'Nederlands', en: 'English' },
    },
    errors: {
        forbidden: 'Je hebt geen rechten voor deze actie.',
        forbiddenPage: 'Je hebt geen toegang tot deze gegevens.',
        sessionExpired: 'Je sessie is verlopen. Je wordt opnieuw aangemeld.',
        saveFailed: 'Opslaan is niet gelukt.',
        notFoundTitle: 'Pagina niet gevonden',
        notFoundDescription: 'Deze pagina bestaat niet (meer).',
        unexpectedTitle: 'Er ging iets mis',
        backToDashboard: 'Naar het overzicht',
    },
};

const en: typeof nl = {
    title: 'Website management',
    documentTitle: (page: string, site?: string) => [page, site, 'Website management'].filter(Boolean).join(' · '),
    common: {
        cancel: 'Cancel',
        close: 'Close',
        retry: 'Try again',
        loading: 'Loading…',
        save: 'Save',
    },
    session: {
        signOut: 'Sign out',
        signedInAs: 'Signed in as',
        loginLoopTitle: 'Signing in did not work',
        loginLoopDescription:
            'Signing in did not result in a session. Check that your browser allows cookies and try again.',
        signInAgain: 'Sign in again',
        noAccessTitle: 'No access',
        noAccessDescription:
            'Your account has no role for website management. Ask an administrator for the content-editor role.',
    },
    uiLanguage: {
        label: 'Admin language',
        names: { nl: 'Nederlands', en: 'English' },
    },
    errors: {
        forbidden: 'You do not have permission to do this.',
        forbiddenPage: 'You do not have access to this data.',
        sessionExpired: 'Your session has expired. You are being signed in again.',
        saveFailed: 'Saving failed.',
        notFoundTitle: 'Page not found',
        notFoundDescription: 'This page does not exist (any more).',
        unexpectedTitle: 'Something went wrong',
        backToDashboard: 'Back to the overview',
    },
};

/** The app-wide texts: the shell, the session and errors any page can run into. */
export const APP_TEXT = localized({ nl, en });
