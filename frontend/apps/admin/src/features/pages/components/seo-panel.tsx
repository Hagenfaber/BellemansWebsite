import { cn } from '@brickhouse/ui/utils';
import { useState } from 'react';
import type { ContentModel } from '@/features/content-model/types';
import { useEditorContext } from '@/features/editor/context';
import type { PageDocument, PageLocalized, PostMeta } from '@/features/editor/types';
import { emptyLocalized, type PageAction } from '@/features/editor/utils';
import { useSiteConfig } from '@/lib/use-site-config';
import { PAGES_TEXT } from '../utils/pages-text';
import { seoChecks } from '../utils/seo-checks';
import type { PagePathLookup } from '../utils/seo-paper';
import { type ArticleInfo, ArticleSettings } from './article-settings';
import { SeoAnalysisPanel } from './seo-analysis-panel';
import { SeoChecksList } from './seo-checks-list';
import { SeoLanguageForm } from './seo-language-form';
import { SettingSwitch } from './setting-switch';
import { SnippetPreview } from './snippet-preview';
import { SocialCardPreview } from './social-card-preview';

type SeoPanelProps = {
    document: PageDocument;
    model: ContentModel;
    isHome: boolean;
    languageCodes: readonly string[];
    pagePathOf: PagePathLookup;
    /** This page's path for a slug in a language. */
    ownPath: (slug: string, language: string) => string;
    /** Set for a post: its blog page. Posts get the article settings and are never in the menu. */
    article?: ArticleInfo;
    dispatch: (action: PageAction, coalesceKey?: string) => void;
};

/** Per language: the page's address, its Google and share texts with previews, the checks and the analysis. */
export const SeoPanel = ({
    document,
    model,
    isHome,
    languageCodes,
    pagePathOf,
    ownPath,
    article,
    dispatch,
}: SeoPanelProps) => {
    const { languages, languageName } = useEditorContext();
    const [language, setLanguage] = useState(languages.targetLanguage ?? languages.defaultLanguage);
    const localized = document.localized[language] ?? emptyLocalized('', '');
    const path = ownPath(localized.slug, language);
    const title = localized.metaTitle || localized.navigationLabel;
    const { websiteUrl } = useSiteConfig();
    const host = new URL(websiteUrl).host;
    const text = PAGES_TEXT.seo;

    const change = (patch: Partial<PageLocalized>, key: keyof PageLocalized) =>
        dispatch({ type: 'setLocalized', language, patch }, `localized|${language}|${key}`);
    const changePost = (patch: Partial<PostMeta>, key: keyof PostMeta) =>
        dispatch({ type: 'setPost', patch }, `post|${key}`);

    return (
        <div className="grid gap-6">
            {!article && (
                <SettingSwitch
                    label={text.showInNavigation}
                    help={text.showInNavigationHelp}
                    checked={document.showInNavigation}
                    onChange={(value) => dispatch({ type: 'setShowInNavigation', value })}
                />
            )}
            <fieldset className="grid gap-2">
                <legend className="mb-1 text-sm font-medium">{text.language}</legend>
                <div className="flex flex-wrap gap-1">
                    {languageCodes.map((code) => (
                        <button
                            key={code}
                            type="button"
                            aria-pressed={code === language}
                            onClick={() => setLanguage(code)}
                            className={cn(
                                'rounded-md border px-3 py-1 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                                code === language
                                    ? 'border-primary bg-primary text-primary-foreground'
                                    : 'border-border hover:bg-muted',
                            )}
                        >
                            {languageName(code)}
                        </button>
                    ))}
                </div>
            </fieldset>
            {article && (
                <ArticleSettings
                    article={article}
                    post={document.post}
                    language={language}
                    localized={localized}
                    onPostChange={changePost}
                    onExcerptChange={(excerpt) => change({ excerpt }, 'excerpt')}
                />
            )}
            <div className="grid gap-6 xl:grid-cols-2">
                <SeoLanguageForm
                    key={language}
                    language={language}
                    localized={localized}
                    isHome={isHome}
                    isPost={article !== undefined}
                    onChange={change}
                />
                <div className="grid content-start gap-4">
                    <div className="grid gap-1.5">
                        <h3 className="text-sm font-semibold text-primary">{text.snippet}</h3>
                        <SnippetPreview
                            siteUrl={websiteUrl}
                            path={path}
                            title={title}
                            description={localized.metaDescription}
                        />
                    </div>
                    <div className="grid gap-1.5">
                        <h3 className="text-sm font-semibold text-primary">{text.social}</h3>
                        <SocialCardPreview
                            host={host}
                            title={title}
                            description={localized.metaDescription}
                            imageMediaId={localized.ogImage?.mediaId}
                        />
                    </div>
                    <SeoChecksList
                        checks={seoChecks({
                            localized: document.localized[language],
                            sections: document.sections,
                            model,
                            language,
                            defaultLanguage: languages.defaultLanguage,
                        })}
                    />
                    <SeoAnalysisPanel
                        document={document}
                        model={model}
                        language={language}
                        defaultLanguage={languages.defaultLanguage}
                        isHome={isHome}
                        pagePathOf={pagePathOf}
                        ownPath={ownPath}
                    />
                </div>
            </div>
        </div>
    );
};
