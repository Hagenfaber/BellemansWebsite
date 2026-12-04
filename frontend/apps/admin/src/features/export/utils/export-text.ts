import { localized } from '@/lib/i18n';

const nl = {
    button: 'Alles exporteren',
    pending: 'Exporteren…',
    hint: 'Download alle talen, pagina’s, algemene teksten, redirects en mediagegevens als één JSON-bestand.',
    done: (fileName: string) => `De export is gedownload als ${fileName}.`,
    failed: 'De export is niet gelukt. Probeer het later opnieuw.',
};

const en: typeof nl = {
    button: 'Export everything',
    pending: 'Exporting…',
    hint: 'Download all languages, pages, site-wide texts, redirects and media details as one JSON file.',
    done: (fileName: string) => `The export has been downloaded as ${fileName}.`,
    failed: 'The export did not work. Please try again later.',
};

/** The texts of the content export. */
export const EXPORT_TEXT = localized({ nl, en });
