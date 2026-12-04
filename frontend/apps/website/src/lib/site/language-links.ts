import type { Alternate, LanguageResponse } from '@/lib/api/types';
import { languageHomePath } from './paths';

export type LanguageLink = {
    code: string;
    /** What the switcher shows: the uppercase code, e.g. `EN`. */
    label: string;
    /** The language's own name, e.g. `English`: the link's title and accessible name. */
    name: string;
    href: string;
    current: boolean;
};

type LanguageLinksOptions = {
    language: string;
    defaultLanguage: string;
    languages: readonly LanguageResponse[];
    /** The current page in each language it is published in; empty on a 404. */
    alternates: readonly Alternate[];
};

/** The current page in a language when it is published there, else that language's home page. */
export const pathForLanguage = (language: string, defaultLanguage: string, alternates: readonly Alternate[]): string =>
    alternates.find((alternate) => alternate.language === language)?.href ??
    languageHomePath(language, defaultLanguage);

/**
 * One link per published language: to the same page where it is published in that language, else to that
 * language's home page. Empty when there is nothing to switch to, so a single-language site shows no switcher.
 */
export const buildLanguageLinks = ({
    language,
    defaultLanguage,
    languages,
    alternates,
}: LanguageLinksOptions): LanguageLink[] => {
    if (languages.length < 2) {
        return [];
    }

    return languages.map((candidate) => ({
        code: candidate.code,
        label: candidate.code.toUpperCase(),
        name: candidate.name,
        href: pathForLanguage(candidate.code, defaultLanguage, alternates),
        current: candidate.code === language,
    }));
};
