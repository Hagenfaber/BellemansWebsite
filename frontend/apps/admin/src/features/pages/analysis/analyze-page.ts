import { resetLocaleData } from '@wordpress/i18n';
import { type AssessorConstructor, assessors, ensureTree, type Paper, type Researcher } from 'yoastseo';
import { toPaper, toResultDto } from 'yoastseo/contract';
import getResearcher from 'yoastseo/researcher';
import type { UiLocale } from '@/lib/i18n';
import type {
    SeoAnalysis,
    SeoAnalysisGroup,
    SeoAnalysisRating,
    SeoAnalysisRequest,
    SeoAnalysisResult,
} from './analysis-types';
import nl from './translations/wordpress-seo-nl.json';

/** The text domain yoastseo translates its messages in. */
const YOAST_DOMAIN = 'wordpress-seo';

/** English is built into yoastseo; a UI language without a translation here falls back to it. */
const TRANSLATIONS: Partial<Record<UiLocale, Record<string, unknown>>> = { nl };

let appliedLocale: UiLocale | undefined;

const applyMessageLocale = (locale: UiLocale) => {
    if (appliedLocale !== locale) {
        resetLocaleData(TRANSLATIONS[locale], YOAST_DOMAIN);
        appliedLocale = locale;
    }
};

const RATING_ORDER: Record<SeoAnalysisResult['rating'], number> = { error: 0, bad: 1, ok: 2, feedback: 3, good: 4 };

/** Yoast's traffic light for an overall score (0–100): up to 40 bad, up to 70 ok, above that good. */
export const overallRating = (score: number): SeoAnalysisRating => {
    if (score > 70) {
        return 'good';
    }

    return score > 40 ? 'ok' : 'bad';
};

const runAssessor = (Assessor: AssessorConstructor, researcher: Researcher, paper: Paper): SeoAnalysisGroup => {
    const assessor = new Assessor(researcher);
    assessor.assess(paper);
    const results = assessor
        .getValidResults()
        .map(toResultDto)
        .map(({ identifier, score, rating, text }) => ({ identifier, score, rating, text }))
        .sort((a, b) => RATING_ORDER[a.rating] - RATING_ORDER[b.rating] || a.score - b.score);
    const overall = assessor.calculateOverallScore();
    const score = Number.isFinite(overall) ? overall : 0;
    return { score, rating: overallRating(score), results };
};

/**
 * Yoast's content analysis of one language of a page: the SEO assessments (only with a focus keyphrase)
 * and the readability ones, with messages in the admin's language. Pure apart from the shared message
 * catalogue, so it runs in the browser's worker and in tests alike.
 */
export const analyzePage = ({ paper: dto, language, uiLocale }: SeoAnalysisRequest): SeoAnalysis => {
    applyMessageLocale(uiLocale);
    const paper = toPaper(dto);
    const LanguageResearcher = getResearcher(language);
    const researcher = new LanguageResearcher(paper);
    ensureTree(paper, researcher);
    return {
        seo: dto.keyphrase?.trim() ? runAssessor(assessors.SEOAssessor, researcher, paper) : null,
        readability: runAssessor(assessors.ContentAssessor, researcher, paper),
    };
};
