import { FORM_ERROR_FIELD, type ValidationMessages } from '@/lib/api/problem-details';
import { localized } from '@/lib/i18n';
import { REDIRECT_PATH_MAX_LENGTH } from './redirect-rules';

const nl = {
    heading: 'Redirects',
    intro: 'Een redirect stuurt bezoekers en zoekmachines van een oud adres door naar een nieuw adres, zodat oude links en zoekresultaten blijven werken. Wijzig je de slug van een gepubliceerde pagina, dan maakt het systeem automatisch een permanente redirect (301) aan van het oude naar het nieuwe adres.',
    search: {
        label: 'Zoeken op pad',
        placeholder: '/oude-pagina',
        summary: (shown: number, total: number) => `${shown} van ${total} redirects`,
    },
    table: {
        caption: 'Alle redirects van de website',
        redirect: 'Van → naar',
        to: 'naar',
        type: 'Type',
        hits: 'Gebruikt',
        lastHit: 'Laatst gebruikt',
        created: 'Aangemaakt',
        actions: 'Acties',
        hitCount: (count: number) => (count === 1 ? '1 keer' : `${count} keer`),
        neverHit: 'Nog nooit',
        createdBy: (name: string) => `door ${name}`,
    },
    /** A status code's label, in the select and as the badge in the table. */
    status: {
        301: '301 · permanent',
        302: '302 · tijdelijk',
    },
    badges: {
        automatic: 'Automatisch',
        automaticHint: 'Automatisch aangemaakt toen een gepubliceerde pagina een andere slug kreeg of verwijderd werd.',
    },
    empty: {
        none: 'Er zijn nog geen redirects. Ze ontstaan vanzelf wanneer je de slug van een gepubliceerde pagina wijzigt, of je voegt er zelf een toe.',
        noMatch: (query: string) => `Geen redirects gevonden voor “${query}”.`,
    },
    form: {
        fromLabel: 'Van (oud pad)',
        fromHint:
            'Het adres dat niet meer bestaat, bijvoorbeeld /oude-pagina of /en/old-page. Bij het opslaan wordt het pad in kleine letters gezet en vallen dubbele en afsluitende schuine strepen weg.',
        toLabel: 'Naar (nieuw pad)',
        toHint: 'Het adres op deze website waar bezoekers terechtkomen, bijvoorbeeld /nieuwe-pagina.',
        statusLabel: 'Soort redirect',
        statusHint:
            'Kies 301 (permanent) als het oude adres definitief verdwenen is: zoekmachines nemen dan het nieuwe adres over. Kies 302 (tijdelijk) als het oude adres later terugkomt: zoekmachines blijven het oude adres tonen.',
    },
    add: {
        open: 'Redirect toevoegen',
        title: 'Redirect toevoegen',
        description: 'Stuur bezoekers van een oud pad door naar een nieuw pad op deze website.',
        submit: 'Toevoegen',
        submitting: 'Toevoegen…',
        done: (from: string, to: string) => `De redirect van ${from} naar ${to} is toegevoegd.`,
    },
    edit: {
        action: 'Bewerken',
        open: (from: string) => `Redirect van ${from} bewerken`,
        title: 'Redirect bewerken',
        description: 'Pas het oude pad, het nieuwe pad of de soort redirect aan.',
        automaticDescription:
            'Deze redirect is automatisch aangemaakt toen een gepubliceerde pagina een andere slug kreeg of verwijderd werd. Na het opslaan geldt hij als een gewone, handmatige redirect.',
        submit: 'Opslaan',
        submitting: 'Opslaan…',
        done: (from: string, to: string) => `De redirect van ${from} naar ${to} is opgeslagen.`,
    },
    remove: {
        action: 'Verwijderen',
        open: (from: string) => `Redirect van ${from} verwijderen`,
        title: 'Redirect verwijderen?',
        description: (from: string, to: string) =>
            `Bezoekers van ${from} komen dan niet meer op ${to} terecht maar krijgen een foutpagina. Dit kan niet ongedaan gemaakt worden.`,
        confirm: 'Verwijderen',
        pending: 'Verwijderen…',
        done: (from: string) => `De redirect van ${from} is verwijderd.`,
    },
    loadFailed: 'De redirects konden niet geladen worden.',
};

const en: typeof nl = {
    heading: 'Redirects',
    intro: 'A redirect sends visitors and search engines from an old address to a new one, so old links and search results keep working. When you change the slug of a published page, the system automatically creates a permanent redirect (301) from the old address to the new one.',
    search: {
        label: 'Search by path',
        placeholder: '/old-page',
        summary: (shown: number, total: number) => `${shown} of ${total} redirects`,
    },
    table: {
        caption: 'All redirects on the website',
        redirect: 'From → to',
        to: 'to',
        type: 'Type',
        hits: 'Used',
        lastHit: 'Last used',
        created: 'Created',
        actions: 'Actions',
        hitCount: (count: number) => (count === 1 ? 'once' : `${count} times`),
        neverHit: 'Never',
        createdBy: (name: string) => `by ${name}`,
    },
    status: {
        301: '301 · permanent',
        302: '302 · temporary',
    },
    badges: {
        automatic: 'Automatic',
        automaticHint: 'Created automatically when a published page got a different slug or was deleted.',
    },
    empty: {
        none: 'There are no redirects yet. They are created automatically when you change the slug of a published page, or you can add one yourself.',
        noMatch: (query: string) => `No redirects found for “${query}”.`,
    },
    form: {
        fromLabel: 'From (old path)',
        fromHint:
            'The address that no longer exists, for example /old-page or /en/old-page. When you save, the path is put in lower case and double and trailing slashes are removed.',
        toLabel: 'To (new path)',
        toHint: 'The address on this website where visitors end up, for example /new-page.',
        statusLabel: 'Type of redirect',
        statusHint:
            'Choose 301 (permanent) if the old address has gone for good: search engines then switch to the new address. Choose 302 (temporary) if the old address will come back later: search engines keep showing the old address.',
    },
    add: {
        open: 'Add redirect',
        title: 'Add redirect',
        description: 'Send visitors from an old path to a new path on this website.',
        submit: 'Add',
        submitting: 'Adding…',
        done: (from: string, to: string) => `The redirect from ${from} to ${to} has been added.`,
    },
    edit: {
        action: 'Edit',
        open: (from: string) => `Edit redirect from ${from}`,
        title: 'Edit redirect',
        description: 'Change the old path, the new path or the type of redirect.',
        automaticDescription:
            'This redirect was created automatically when a published page got a different slug or was deleted. Once saved, it counts as an ordinary, manual redirect.',
        submit: 'Save',
        submitting: 'Saving…',
        done: (from: string, to: string) => `The redirect from ${from} to ${to} has been saved.`,
    },
    remove: {
        action: 'Delete',
        open: (from: string) => `Delete redirect from ${from}`,
        title: 'Delete redirect?',
        description: (from: string, to: string) =>
            `Visitors to ${from} will no longer end up on ${to} but get an error page instead. This cannot be undone.`,
        confirm: 'Delete',
        pending: 'Deleting…',
        done: (from: string) => `The redirect from ${from} has been deleted.`,
    },
    loadFailed: 'The redirects could not be loaded.',
};

/** The texts of the redirects manager. */
export const REDIRECTS_TEXT = localized({ nl, en });

const nlRules = {
    pathRequired: 'Vul een pad in.',
    pathLeadingSlash: 'Een pad begint met een schuine streep (/), bijvoorbeeld /oude-pagina.',
    pathWhitespace: 'Een pad mag geen spaties bevatten.',
    pathQueryOrFragment: 'Een pad mag geen ? of # bevatten.',
    pathTooLong: `Een pad mag maximaal ${REDIRECT_PATH_MAX_LENGTH} tekens lang zijn.`,
    fromPathInvalid: 'Vul het oude pad in, bijvoorbeeld /oude-pagina, zonder spaties, ? of #.',
    toPathInvalid: 'Vul het nieuwe pad in, bijvoorbeeld /nieuwe-pagina, zonder spaties, ? of #.',
    samePaths: 'Het nieuwe pad moet verschillen van het oude pad.',
    statusInvalid: 'Kies 301 (permanent) of 302 (tijdelijk).',
    alreadyExists: 'Er bestaat al een redirect vanaf dit pad.',
    fromIsLivePage: 'Op dit pad staat een gepubliceerde pagina. Een redirect zou die pagina onbereikbaar maken.',
    loop: 'Deze redirect maakt een lus: het nieuwe pad stuurt, rechtstreeks of via andere redirects, terug naar het oude.',
    notFound: 'Deze redirect bestaat niet meer. Vernieuw de pagina.',
};

const enRules: typeof nlRules = {
    pathRequired: 'Enter a path.',
    pathLeadingSlash: 'A path starts with a slash (/), for example /old-page.',
    pathWhitespace: 'A path cannot contain spaces.',
    pathQueryOrFragment: 'A path cannot contain ? or #.',
    pathTooLong: `A path can be at most ${REDIRECT_PATH_MAX_LENGTH} characters long.`,
    fromPathInvalid: 'Enter the old path, for example /old-page, without spaces, ? or #.',
    toPathInvalid: 'Enter the new path, for example /new-page, without spaces, ? or #.',
    samePaths: 'The new path must be different from the old path.',
    statusInvalid: 'Choose 301 (permanent) or 302 (temporary).',
    alreadyExists: 'A redirect from this path already exists.',
    fromIsLivePage: 'A published page lives at this path. A redirect would make that page unreachable.',
    loop: 'This redirect creates a loop: the new path leads back to the old one, directly or through other redirects.',
    notFound: 'This redirect no longer exists. Refresh the page.',
};

/** Client-side rules for a redirect, worded like the Admin API's own checks. */
export const REDIRECT_RULE_MESSAGES = localized({ nl: nlRules, en: enRules });

/**
 * The Admin API's validation keys for redirects (Brickhouse.Domain `ValidationKeys.Redirect`), in one UI
 * language, on the request field they belong to. Any other key falls back to the server's own message.
 */
const validationMessages = (rules: typeof nlRules): ValidationMessages => ({
    'Redirect.FromPathInvalid': { field: 'fromPath', message: rules.fromPathInvalid },
    'Redirect.ToPathInvalid': { field: 'toPath', message: rules.toPathInvalid },
    'Redirect.StatusCodeInvalid': { field: 'statusCode', message: rules.statusInvalid },
    'Redirect.PointsToItself': { field: 'toPath', message: rules.samePaths },
    'Redirect.CreatesLoop': { field: 'toPath', message: rules.loop },
    'Redirect.FromPathIsLivePage': { field: 'fromPath', message: rules.fromIsLivePage },
    'Redirect.AlreadyExists': { field: 'fromPath', message: rules.alreadyExists },
    'Redirect.NotFound': { field: FORM_ERROR_FIELD, message: rules.notFound },
});

/** The Admin API's validation keys for redirects, in the current UI language. */
export const REDIRECT_VALIDATION_MESSAGES = localized<ValidationMessages>({
    nl: validationMessages(nlRules),
    en: validationMessages(enRules),
});
