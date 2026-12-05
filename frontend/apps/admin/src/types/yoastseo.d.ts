// yoastseo (GPL-3.0) ships CommonJS without type declarations. These cover only the entry points the
// admin's SEO analysis uses: the per-language researcher, the serializable Paper/Result contract, the
// tree builder and the two assessors.

declare module 'yoastseo' {
    /** The analysed content; built with `toPaper` from `yoastseo/contract`. */
    export interface Paper {
        getText(): string;
        getKeyword(): string;
    }

    export interface Researcher {
        setPaper(paper: Paper): void;
    }

    export interface AssessmentResult {
        getIdentifier(): string;
        getScore(): number;
        getText(): string;
    }

    export interface Assessor {
        assess(paper: Paper): void;
        getValidResults(): AssessmentResult[];
        /** 0 to 100; Yoast shows `score / 10` through `scoreToRating`. */
        calculateOverallScore(): number;
    }

    export type AssessorConstructor = new (researcher: Researcher, options?: Record<string, unknown>) => Assessor;

    /** Parses the paper's HTML into the tree the assessments read; must run before assessing. */
    export function ensureTree(paper: Paper, researcher: Researcher): void;

    export const assessors: {
        SEOAssessor: AssessorConstructor;
        ContentAssessor: AssessorConstructor;
    };
}

declare module 'yoastseo/researcher' {
    import type { Paper, Researcher } from 'yoastseo';

    /** The Researcher class for a language code or locale (`nl`, `nl_BE`); the default one when unsupported. */
    export default function getResearcher(languageOrLocale?: string): new (paper?: Paper) => Researcher;
}

declare module 'yoastseo/contract' {
    import type { AssessmentResult, Paper } from 'yoastseo';

    /** The serializable input of the analysis; every field but `text` is optional. Unknown keys throw. */
    export type PaperDto = {
        text: string;
        keyphrase?: string;
        synonyms?: string;
        locale?: string;
        description?: string;
        title?: string;
        slug?: string;
        permalink?: string;
        titleWidth?: number;
        textTitle?: string;
        date?: string;
        writingDirection?: 'LTR' | 'RTL';
        isFrontPage?: boolean;
    };

    export type ResultRating = 'error' | 'feedback' | 'bad' | 'ok' | 'good';

    export type ResultDto = {
        identifier: string;
        score: number;
        rating: ResultRating;
        /** Translated feedback; contains `<a href='https://yoa.st/…' target='_blank'>` links. */
        text: string;
        marks: unknown[];
        editFieldName: string;
        editFieldAriaLabel: string;
        isOptimizable: boolean;
        isBeta: boolean;
        flaggedItems: (string | number)[];
    };

    export function toPaper(dto: PaperDto): Paper;

    export function toResultDto(result: AssessmentResult): ResultDto;
}
