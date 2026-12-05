import type { PaperDto, ResultRating } from 'yoastseo/contract';
import type { UiLocale } from '@/lib/i18n';

/** What the analysis worker is asked: one language of a page, with messages in the admin's language. */
export type SeoAnalysisRequest = {
    paper: PaperDto;
    /** The content language, e.g. `nl`: picks Yoast's word lists, stemmer and readability rules. */
    language: string;
    uiLocale: UiLocale;
};

export type SeoAnalysisRating = 'bad' | 'ok' | 'good';

/** One finding: its stable id, Yoast's score with its rating, and the message (HTML from Yoast). */
export type SeoAnalysisResult = {
    identifier: string;
    score: number;
    rating: ResultRating;
    text: string;
};

/** The SEO or readability half: overall score 0–100, its traffic light and the findings, worst first. */
export type SeoAnalysisGroup = {
    score: number;
    rating: SeoAnalysisRating;
    results: SeoAnalysisResult[];
};

/** `seo` is null without a focus keyphrase: Yoast's SEO checks are about that keyphrase. */
export type SeoAnalysis = {
    seo: SeoAnalysisGroup | null;
    readability: SeoAnalysisGroup;
};

export type SeoWorkerRequest = { id: number; request: SeoAnalysisRequest };

export type SeoWorkerResponse = { id: number; analysis: SeoAnalysis } | { id: number; error: string };
