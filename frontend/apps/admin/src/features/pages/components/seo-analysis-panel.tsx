import { Info } from 'lucide-react';
import type { ContentModel } from '@/features/content-model/types';
import type { PageDocument } from '@/features/editor/types';
import { useGlobalsQuery } from '@/features/globals/api';
import { uiLocale } from '@/lib/i18n';
import { useSiteConfig } from '@/lib/use-site-config';
import { useSeoAnalysis } from '../hooks/use-seo-analysis';
import { PAGES_TEXT } from '../utils/pages-text';
import { analysisLocale, buildSeoPaper, type PagePathLookup, seoTitle } from '../utils/seo-paper';
import { measureTitleWidth } from '../utils/title-width';
import { SeoAnalysisSection } from './seo-analysis-section';

type SeoAnalysisPanelProps = {
    document: PageDocument;
    model: ContentModel;
    language: string;
    defaultLanguage: string;
    isHome: boolean;
    pagePathOf: PagePathLookup;
    ownPath?: (slug: string, language: string) => string;
};

/** The site's Open Graph locale for a language (e.g. `nl_BE`), once the globals are loaded. */
const useOgLocale = (language: string): string | undefined => {
    const globals = useGlobalsQuery();
    const ogLocale = (globals.data?.published ?? globals.data?.draft)?.values.ogLocale;
    if (typeof ogLocale === 'object' && ogLocale !== null) {
        const value = (ogLocale as Record<string, unknown>)[language];
        return typeof value === 'string' ? value : undefined;
    }

    return typeof ogLocale === 'string' ? ogLocale : undefined;
};

/** Yoast's SEO and readability analysis of one language of the page, updated as the page is edited. */
export const SeoAnalysisPanel = ({
    document,
    model,
    language,
    defaultLanguage,
    isHome,
    pagePathOf,
    ownPath,
}: SeoAnalysisPanelProps) => {
    const { websiteUrl } = useSiteConfig();
    const ogLocale = useOgLocale(language);
    const paper = buildSeoPaper({
        document,
        model,
        language,
        defaultLanguage,
        isHome,
        pagePathOf,
        ownPath,
        websiteUrl,
        locale: analysisLocale(language, ogLocale),
        titleWidth: measureTitleWidth(seoTitle(document, language)),
    });
    const { status, analysis } = useSeoAnalysis({ paper, language, uiLocale: uiLocale() });
    const text = PAGES_TEXT.analysis;

    return (
        <section aria-labelledby="seo-analysis" aria-busy={status === 'pending'} className="grid gap-3">
            <div className="grid gap-1">
                <h3 id="seo-analysis" className="flex items-center gap-2 text-sm font-semibold text-primary">
                    {text.heading}
                    {status === 'pending' && (
                        <span className="text-xs font-normal text-muted-foreground">{text.analysing}</span>
                    )}
                </h3>
                <p className="text-xs text-muted-foreground">{text.intro}</p>
            </div>
            {status === 'failed' && <p className="text-sm text-destructive">{text.failed}</p>}
            {analysis && (
                <div className="grid gap-4">
                    {analysis.seo ? (
                        <SeoAnalysisSection id="seo-analysis-seo" label={text.seo} group={analysis.seo} />
                    ) : (
                        <p className="flex items-start gap-2 text-sm">
                            <Info className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                            {text.keyphrasePrompt}
                        </p>
                    )}
                    <SeoAnalysisSection
                        id="seo-analysis-readability"
                        label={text.readability}
                        group={analysis.readability}
                    />
                </div>
            )}
        </section>
    );
};
