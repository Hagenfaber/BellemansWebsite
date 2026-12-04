import type { Language } from '../types';

export type TranslationProgress = {
    translated: number;
    total: number;
    /** Rounded down, so a language with one text left never reads as 100%. */
    percent: number;
    complete: boolean;
};

/** How far a language is translated: its non-empty values against all content entries. */
export const translationProgress = ({
    translatedCount,
    totalCount,
}: Pick<Language, 'translatedCount' | 'totalCount'>): TranslationProgress => {
    if (totalCount <= 0) {
        return { translated: 0, total: 0, percent: 0, complete: false };
    }

    const translated = Math.min(Math.max(translatedCount, 0), totalCount);
    return {
        translated,
        total: totalCount,
        percent: Math.floor((translated * 100) / totalCount),
        complete: translated === totalCount,
    };
};
