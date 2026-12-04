import type { ValidationMessages } from '@/lib/api/problem-details';
import { localized } from '@/lib/i18n';
import { LANGUAGE_NAME_MAX_LENGTH } from './language-rules';

const nl = {
    heading: 'Talen',
    intro: 'De talen waarin de website bestaat. De standaardtaal heeft geen voorvoegsel in de URL, en een tekst die in een andere taal ontbreekt, verschijnt in de standaardtaal.',
    table: {
        caption: 'Alle talen van de website',
        language: 'Taal',
        published: 'Gepubliceerd',
        progress: 'Vertaald',
        actions: 'Acties',
    },
    badges: {
        default: 'Standaard',
        published: 'Gepubliceerd',
        unpublished: 'Niet gepubliceerd',
    },
    progress: {
        label: (name: string) => `Vertaalvoortgang ${name}`,
        summary: (translated: number, total: number, percent: number) =>
            `${translated} van ${total} pagina's vertaald (${percent}%)`,
        short: (translated: number, total: number) => `${translated} / ${total}`,
    },
    publish: {
        label: (name: string) => `${name} publiceren`,
        defaultAlwaysPublished: 'De standaardtaal is altijd gepubliceerd.',
        published: (name: string) => `${name} is gepubliceerd. Binnen 30 seconden staat de taal op de website.`,
        unpublished: (name: string) => `${name} is niet meer gepubliceerd.`,
    },
    add: {
        open: 'Taal toevoegen',
        title: 'Taal toevoegen',
        description:
            'Een nieuwe taal is eerst niet gepubliceerd. Tot een tekst vertaald is, toont de website de standaardtaal.',
        codeLabel: 'Taalcode',
        codeHint:
            'Kleine letters volgens ISO 639, eventueel met een regio in hoofdletters, bijvoorbeeld fr of nl-BE. Dit kan later niet meer veranderen.',
        nameLabel: 'Naam in de taal zelf',
        nameHint: 'Bijvoorbeeld Français of Deutsch.',
        submit: 'Toevoegen',
        submitting: 'Toevoegen…',
        added: (name: string) => `${name} is toegevoegd.`,
    },
    rename: {
        open: (name: string) => `${name} hernoemen`,
        action: 'Hernoemen',
        title: (code: string) => `Naam van taal ${code} wijzigen`,
        nameLabel: 'Naam in de taal zelf',
        submit: 'Opslaan',
        submitting: 'Opslaan…',
        renamed: (name: string) => `De naam is gewijzigd in ${name}.`,
    },
    setDefault: {
        action: 'Standaard maken',
        open: (name: string) => `${name} de standaardtaal maken`,
        title: (name: string) => `${name} de standaardtaal maken?`,
        description: (name: string, current: string) =>
            `${name} krijgt de URL's zonder voorvoegsel en wordt de terugvaltaal voor ontbrekende teksten. ${name} wordt ook gepubliceerd. ${current} blijft gepubliceerd, met een voorvoegsel in de URL.`,
        confirm: 'Standaard maken',
        pending: 'Bezig…',
        done: (name: string) => `${name} is nu de standaardtaal.`,
    },
    remove: {
        action: 'Verwijderen',
        open: (name: string) => `${name} verwijderen`,
        defaultCannotBeDeleted: 'De standaardtaal kan niet verwijderd worden.',
        title: (name: string) => `${name} verwijderen?`,
        description: (name: string) =>
            `Alle vertalingen in het ${name} worden ook verwijderd. Dit kan niet ongedaan gemaakt worden.`,
        confirm: 'Verwijderen',
        pending: 'Verwijderen…',
        done: (name: string) => `${name} is verwijderd.`,
    },
    loadFailed: 'De talen konden niet geladen worden.',
};

const en: typeof nl = {
    heading: 'Languages',
    intro: 'The languages the website is available in. The default language has no prefix in the URL, and a text that is missing in another language appears in the default language.',
    table: {
        caption: 'All languages of the website',
        language: 'Language',
        published: 'Published',
        progress: 'Translated',
        actions: 'Actions',
    },
    badges: {
        default: 'Default',
        published: 'Published',
        unpublished: 'Not published',
    },
    progress: {
        label: (name: string) => `Translation progress for ${name}`,
        summary: (translated: number, total: number, percent: number) =>
            `${translated} of ${total} pages translated (${percent}%)`,
        short: (translated: number, total: number) => `${translated} / ${total}`,
    },
    publish: {
        label: (name: string) => `Publish ${name}`,
        defaultAlwaysPublished: 'The default language is always published.',
        published: (name: string) => `${name} is published. The language will be on the website within 30 seconds.`,
        unpublished: (name: string) => `${name} is no longer published.`,
    },
    add: {
        open: 'Add language',
        title: 'Add language',
        description:
            'A new language starts out unpublished. Until a text has been translated, the website shows the default language.',
        codeLabel: 'Language code',
        codeHint:
            'Lower case following ISO 639, optionally with a region in capitals, for example fr or nl-BE. This cannot be changed later.',
        nameLabel: 'Name in the language itself',
        nameHint: 'For example Français or Deutsch.',
        submit: 'Add',
        submitting: 'Adding…',
        added: (name: string) => `${name} has been added.`,
    },
    rename: {
        open: (name: string) => `Rename ${name}`,
        action: 'Rename',
        title: (code: string) => `Change the name of language ${code}`,
        nameLabel: 'Name in the language itself',
        submit: 'Save',
        submitting: 'Saving…',
        renamed: (name: string) => `The name has been changed to ${name}.`,
    },
    setDefault: {
        action: 'Make default',
        open: (name: string) => `Make ${name} the default language`,
        title: (name: string) => `Make ${name} the default language?`,
        description: (name: string, current: string) =>
            `${name} gets the URLs without a prefix and becomes the fallback language for missing texts. ${name} is also published. ${current} stays published, with a prefix in the URL.`,
        confirm: 'Make default',
        pending: 'Working…',
        done: (name: string) => `${name} is now the default language.`,
    },
    remove: {
        action: 'Delete',
        open: (name: string) => `Delete ${name}`,
        defaultCannotBeDeleted: 'The default language cannot be deleted.',
        title: (name: string) => `Delete ${name}?`,
        description: (name: string) => `All translations in ${name} are deleted as well. This cannot be undone.`,
        confirm: 'Delete',
        pending: 'Deleting…',
        done: (name: string) => `${name} has been deleted.`,
    },
    loadFailed: 'The languages could not be loaded.',
};

/** The texts of language management. */
export const LANGUAGES_TEXT = localized({ nl, en });

const nlRules = {
    codeRequired: 'Vul een taalcode in.',
    codeInvalid:
        'Gebruik kleine letters (2 of 3), eventueel gevolgd door een streepje en een regio in hoofdletters, zoals fr of nl-BE.',
    nameRequired: 'Vul de naam van de taal in.',
    nameTooLong: `De naam mag maximaal ${LANGUAGE_NAME_MAX_LENGTH} tekens lang zijn.`,
};

const enRules: typeof nlRules = {
    codeRequired: 'Enter a language code.',
    codeInvalid:
        'Use lower-case letters (2 or 3), optionally followed by a hyphen and a region in capitals, such as fr or nl-BE.',
    nameRequired: 'Enter the name of the language.',
    nameTooLong: `The name can be at most ${LANGUAGE_NAME_MAX_LENGTH} characters long.`,
};

/** Client-side rules, worded like the Admin API's own checks. */
export const LANGUAGE_RULE_MESSAGES = localized({ nl: nlRules, en: enRules });

/** What only the Admin API can check, because it needs the other languages. */
const nlServerRules = {
    alreadyExists: 'Er bestaat al een taal met deze code.',
    notFound: 'Deze taal bestaat niet meer. Vernieuw de pagina.',
    defaultCannotBeUnpublished: 'De standaardtaal is altijd gepubliceerd.',
    defaultCannotBeDeleted: 'De standaardtaal kan niet verwijderd worden. Maak eerst een andere taal de standaardtaal.',
};

const enServerRules: typeof nlServerRules = {
    alreadyExists: 'A language with this code already exists.',
    notFound: 'This language no longer exists. Refresh the page.',
    defaultCannotBeUnpublished: 'The default language is always published.',
    defaultCannotBeDeleted: 'The default language cannot be deleted. Make another language the default first.',
};

/** The Admin API's validation keys for languages, in one UI language, on the request field they belong to. */
const validationMessages = (rules: typeof nlRules, server: typeof nlServerRules): ValidationMessages => ({
    'Language.CodeRequired': { field: 'code', message: rules.codeRequired },
    'Language.CodeInvalid': { field: 'code', message: rules.codeInvalid },
    'Language.NameRequired': { field: 'name', message: rules.nameRequired },
    'Language.NameTooLong': { field: 'name', message: rules.nameTooLong },
    'Language.AlreadyExists': { field: 'code', message: server.alreadyExists },
    'Language.NotFound': { field: '', message: server.notFound },
    'Language.DefaultCannotBeUnpublished': { field: 'isPublished', message: server.defaultCannotBeUnpublished },
    'Language.DefaultCannotBeDeleted': { field: '', message: server.defaultCannotBeDeleted },
});

/** The Admin API's validation keys for languages, in the current UI language. */
export const LANGUAGE_VALIDATION_MESSAGES = localized<ValidationMessages>({
    nl: validationMessages(nlRules, nlServerRules),
    en: validationMessages(enRules, enServerRules),
});
