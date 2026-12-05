import { FORM_ERROR_FIELD, type ValidationMessages } from '@/lib/api/problem-details';
import { localized } from '@/lib/i18n';
import { HTML_MAX_LENGTH, SUBJECT_MAX_LENGTH } from './contact-email-rules';

const nl = {
    heading: 'E-mailsjablonen',
    intro: 'De e-mail die je krijgt wanneer iemand het contactformulier invult, en het automatische antwoord dat de bezoeker ontvangt. Velden tussen dubbele accolades, zoals {{name}}, worden bij het versturen ingevuld met de gegevens van het bericht.',
    loadFailed: 'De e-mailsjablonen konden niet geladen worden.',
    notification: {
        title: 'Melding aan jou',
        description:
            'De e-mail die naar de ingestelde ontvangers gaat bij elk nieuw bericht. Antwoorden gaat rechtstreeks naar de bezoeker.',
        isDefault: 'Standaardsjabloon',
    },
    autoReply: {
        title: 'Automatisch antwoord',
        description:
            'De bevestiging die de bezoeker krijgt, in de taal waarin het formulier werd ingevuld. Zonder ingeschakeld sjabloon voor een taal krijgt de bezoeker geen automatisch antwoord.',
        languages: 'Taal van het automatische antwoord',
        enabled: 'Aan/uit',
        enabledHelp: (language: string) =>
            `Bezoekers die het formulier in deze taal (${language}) invullen, krijgen dit antwoord.`,
        on: 'Aan',
        off: 'Uit',
        unsaved: 'niet opgeslagen',
    },
    editor: {
        subject: 'Onderwerp',
        html: 'HTML',
        htmlHint:
            'De volledige HTML van de e-mail. Afbeeldingen als data-URI worden bij het versturen als bijlage ingesloten.',
        placeholders: 'Velden invoegen',
        placeholdersHint: 'Klik op een veld om het op de cursorpositie in het onderwerp of de HTML in te voegen.',
        insert: (token: string) => `${token} invoegen`,
        placeholderUnknown: (unknown: readonly string[], known: readonly string[]) =>
            `${unknown.length === 1 ? 'Onbekend veld' : 'Onbekende velden'}: ${unknown.join(', ')}. Gebruik ${known.join(', ')}.`,
    },
    preview: {
        heading: 'Voorbeeld',
        sample: 'Met voorbeeldgegevens van Jan Peeters.',
        subject: 'Onderwerp:',
        frameTitle: 'Voorbeeld van de e-mail',
        empty: 'Vul een onderwerp en de HTML in om een voorbeeld te zien.',
        loading: 'Voorbeeld laden…',
        failed: 'Het voorbeeld kon niet geladen worden.',
        invalid: 'Het voorbeeld kan niet getoond worden:',
    },
    meta: {
        updated: (dateTime: string, user: string | null) =>
            user ? `Laatst gewijzigd op ${dateTime} door ${user}.` : `Laatst gewijzigd op ${dateTime}.`,
        neverSaved: 'Nog niet opgeslagen.',
        unsaved: 'Niet-opgeslagen wijzigingen',
    },
    save: {
        action: 'Opslaan',
        pending: 'Opslaan…',
        done: 'Het e-mailsjabloon is opgeslagen.',
    },
    reset: {
        action: 'Standaard herstellen',
        title: 'Standaardsjabloon herstellen?',
        description:
            'Je eigen onderwerp en HTML voor de melding worden verwijderd en de ingebouwde standaardmelding wordt weer gebruikt. Dit kan niet ongedaan gemaakt worden.',
        confirm: 'Standaard herstellen',
        pending: 'Herstellen…',
        done: 'De standaardmelding wordt weer gebruikt.',
    },
    test: {
        action: 'Testmail sturen',
        pending: 'Versturen…',
        hint: 'Stuurt het opgeslagen sjabloon met voorbeeldgegevens naar de ingestelde ontvangers, nooit naar een bezoeker.',
        unsavedHint: 'Sla eerst je wijzigingen op: de testmail gebruikt het opgeslagen sjabloon.',
        neverSavedHint: 'Sla eerst een onderwerp en HTML op om een testmail te sturen.',
        success: 'De testmail is verstuurd naar de ingestelde ontvangers.',
        failure: (status: string) => `De testmail kon niet verstuurd worden (${status}).`,
        noResponse: 'geen antwoord',
        response: 'Antwoord e-maildienst',
    },
};

const en: typeof nl = {
    heading: 'Email templates',
    intro: 'The email you receive when someone fills in the contact form, and the automatic reply the visitor gets. Fields in double braces, such as {{name}}, are filled in with the message details when the email is sent.',
    loadFailed: 'The email templates could not be loaded.',
    notification: {
        title: 'Notification to you',
        description:
            'The email that goes to the configured recipients for every new message. Replying goes straight to the visitor.',
        isDefault: 'Default template',
    },
    autoReply: {
        title: 'Automatic reply',
        description:
            'The confirmation the visitor receives, in the language the form was filled in. Without an enabled template for a language, the visitor gets no automatic reply.',
        languages: 'Language of the automatic reply',
        enabled: 'On/off',
        enabledHelp: (language: string) =>
            `Visitors who fill in the form in this language (${language}) receive this reply.`,
        on: 'On',
        off: 'Off',
        unsaved: 'not saved',
    },
    editor: {
        subject: 'Subject',
        html: 'HTML',
        htmlHint: 'The complete HTML of the email. Images as data URIs are embedded as attachments when sending.',
        placeholders: 'Insert fields',
        placeholdersHint: 'Click a field to insert it at the cursor in the subject or the HTML.',
        insert: (token: string) => `Insert ${token}`,
        placeholderUnknown: (unknown: readonly string[], known: readonly string[]) =>
            `${unknown.length === 1 ? 'Unknown field' : 'Unknown fields'}: ${unknown.join(', ')}. Use ${known.join(', ')}.`,
    },
    preview: {
        heading: 'Preview',
        sample: 'With sample details of Jan Peeters.',
        subject: 'Subject:',
        frameTitle: 'Preview of the email',
        empty: 'Fill in a subject and the HTML to see a preview.',
        loading: 'Loading preview…',
        failed: 'The preview could not be loaded.',
        invalid: 'The preview cannot be shown:',
    },
    meta: {
        updated: (dateTime: string, user: string | null) =>
            user ? `Last changed on ${dateTime} by ${user}.` : `Last changed on ${dateTime}.`,
        neverSaved: 'Not saved yet.',
        unsaved: 'Unsaved changes',
    },
    save: {
        action: 'Save',
        pending: 'Saving…',
        done: 'The email template has been saved.',
    },
    reset: {
        action: 'Restore default',
        title: 'Restore the default template?',
        description:
            'Your own subject and HTML for the notification are deleted and the built-in default notification is used again. This cannot be undone.',
        confirm: 'Restore default',
        pending: 'Restoring…',
        done: 'The default notification is used again.',
    },
    test: {
        action: 'Send test email',
        pending: 'Sending…',
        hint: 'Sends the saved template with sample details to the configured recipients, never to a visitor.',
        unsavedHint: 'Save your changes first: the test email uses the saved template.',
        neverSavedHint: 'Save a subject and HTML first to send a test email.',
        success: 'The test email was sent to the configured recipients.',
        failure: (status: string) => `The test email could not be sent (${status}).`,
        noResponse: 'no response',
        response: 'Email service response',
    },
};

/** The texts of the contact e-mail templates ("E-mailsjablonen"). */
export const CONTACT_EMAILS_TEXT = localized({ nl, en });

const nlRules = {
    subjectRequired: 'Vul een onderwerp in.',
    subjectTooLong: `Het onderwerp mag maximaal ${SUBJECT_MAX_LENGTH} tekens lang zijn.`,
    htmlRequired: 'Vul de HTML van de e-mail in.',
    htmlTooLong: `De HTML mag maximaal ${HTML_MAX_LENGTH.toLocaleString('nl-BE')} tekens lang zijn.`,
    notSaved:
        'Sla eerst een onderwerp en HTML op voor dit automatische antwoord; de testmail gebruikt het opgeslagen sjabloon.',
    languageUnknown: 'Deze taal bestaat niet (meer) op de website. Herlaad de pagina.',
};

const enRules: typeof nlRules = {
    subjectRequired: 'Enter a subject.',
    subjectTooLong: `The subject can be at most ${SUBJECT_MAX_LENGTH} characters long.`,
    htmlRequired: 'Enter the HTML of the email.',
    htmlTooLong: `The HTML can be at most ${HTML_MAX_LENGTH.toLocaleString('en-GB')} characters long.`,
    notSaved: 'Save a subject and HTML for this automatic reply first; the test email uses the saved template.',
    languageUnknown: 'This language does not exist (any more) on the website. Reload the page.',
};

/**
 * The Admin API's validation keys for contact e-mail templates, on the request field they belong to. An
 * unknown placeholder (`contactEmail.placeholder.unknown`, under `subject` or `html`) keeps the server's own
 * message, because only that one names the placeholder; the editor also flags it in Dutch while typing.
 */
const validationMessages = (rules: typeof nlRules): ValidationMessages => ({
    'contactEmail.subject.required': { field: 'subject', message: rules.subjectRequired },
    'contactEmail.subject.tooLong': { field: 'subject', message: rules.subjectTooLong },
    'contactEmail.html.required': { field: 'html', message: rules.htmlRequired },
    'contactEmail.html.tooLong': { field: 'html', message: rules.htmlTooLong },
    'contactEmail.notSaved': { field: FORM_ERROR_FIELD, message: rules.notSaved },
    'contactEmail.language.unknown': { field: FORM_ERROR_FIELD, message: rules.languageUnknown },
});

/** The Admin API's validation keys for contact e-mail templates, in the current UI language. */
export const CONTACT_EMAIL_VALIDATION_MESSAGES = localized<ValidationMessages>({
    nl: validationMessages(nlRules),
    en: validationMessages(enRules),
});
