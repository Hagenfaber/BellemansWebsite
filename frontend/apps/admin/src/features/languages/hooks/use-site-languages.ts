import { useLanguagesQuery } from '../api/use-languages-query';
import type { Language } from '../types';

type UseSiteLanguagesReturn = {
    languages: Language[];
    /** The default language's code; undefined until loaded (or if none is set). */
    defaultLanguage: string | undefined;
    nameOf: (code: string) => string;
    isPending: boolean;
    error: unknown;
};

/** The site's content languages, the default first, with a code-to-name lookup. */
export const useSiteLanguages = (): UseSiteLanguagesReturn => {
    const { data, isPending, error } = useLanguagesQuery();
    const languages = data ?? [];
    return {
        languages,
        defaultLanguage: languages.find((language) => language.isDefault)?.code,
        nameOf: (code) => languages.find((language) => language.code === code)?.name ?? code,
        isPending,
        error,
    };
};
