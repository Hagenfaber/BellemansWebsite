import { Label } from '@brickhouse/ui/ui/label';
import { parseFields } from '@/features/content-model/utils';
import { ImageControl } from '@/features/editor/components';
import { useEditorContext } from '@/features/editor/context';
import type { PageLocalized } from '@/features/editor/types';
import { issuesAt, localizedPath } from '@/features/editor/utils';
import { PAGES_TEXT } from '../utils/pages-text';
import { SEO_LIMITS } from '../utils/seo-checks';
import { SettingSwitch } from './setting-switch';
import { SettingTextField } from './setting-text-field';

type SeoLanguageFormProps = {
    language: string;
    localized: PageLocalized;
    isHome: boolean;
    /** A post: the menu name is the article's title. */
    isPost?: boolean;
    onChange: (patch: Partial<PageLocalized>, key: keyof PageLocalized) => void;
};

/** The page's share image: an image field like any other, outside the section values. */
const [OG_IMAGE_FIELD] = parseFields([{ name: 'ogImage', kind: 'image', label: 'ogImage', translatable: false }]);

/** One language's settings: published, menu name, slug, focus keyphrase, SEO texts, share image and noindex. */
export const SeoLanguageForm = ({ language, localized, isHome, isPost, onChange }: SeoLanguageFormProps) => {
    const { languages, languageName, issues } = useEditorContext();
    const text = PAGES_TEXT.seo;
    const isDefault = language === languages.defaultLanguage;
    const at = (key: keyof PageLocalized) => issuesAt(issues, localizedPath(language, key));

    return (
        <div className="grid content-start gap-4">
            <SettingSwitch
                label={text.publishedInLanguage(languageName(language))}
                help={isHome && isDefault ? text.defaultAlwaysPublished : text.publishedHelp}
                checked={localized.published}
                disabled={isHome && isDefault}
                onChange={(published) => onChange({ published }, 'published')}
            />
            <SettingTextField
                label={isPost ? PAGES_TEXT.post.title : text.navigationLabel}
                help={isPost ? PAGES_TEXT.post.titleHelp : undefined}
                value={localized.navigationLabel}
                issues={at('navigationLabel')}
                onChange={(navigationLabel) => onChange({ navigationLabel }, 'navigationLabel')}
            />
            {!isHome && (
                <SettingTextField
                    label={text.slug}
                    help={PAGES_TEXT.slug.redirectNote}
                    value={localized.slug}
                    issues={at('slug')}
                    onChange={(slug) => onChange({ slug: slug.trim().toLowerCase() }, 'slug')}
                />
            )}
            <SettingTextField
                label={text.focusKeyphrase}
                help={text.focusKeyphraseHelp}
                value={localized.focusKeyphrase}
                issues={at('focusKeyphrase')}
                onChange={(focusKeyphrase) => onChange({ focusKeyphrase }, 'focusKeyphrase')}
            />
            <SettingTextField
                label={text.metaTitle}
                help={text.metaTitleHelp}
                value={localized.metaTitle}
                idealLength={SEO_LIMITS.titleMax}
                issues={at('metaTitle')}
                onChange={(metaTitle) => onChange({ metaTitle }, 'metaTitle')}
            />
            <SettingTextField
                label={text.metaDescription}
                help={text.metaDescriptionHelp}
                value={localized.metaDescription}
                idealLength={SEO_LIMITS.descriptionMax}
                issues={at('metaDescription')}
                multiline
                onChange={(metaDescription) => onChange({ metaDescription }, 'metaDescription')}
            />
            <div className="grid gap-1.5">
                <Label htmlFor={`og-${language}`}>{text.ogImage}</Label>
                <p className="text-xs text-muted-foreground">{text.ogImageHelp}</p>
                {OG_IMAGE_FIELD && (
                    <ImageControl
                        id={`og-${language}`}
                        field={OG_IMAGE_FIELD}
                        language={language}
                        value={localized.ogImage ?? undefined}
                        invalid={false}
                        onChange={(value) =>
                            onChange({ ogImage: (value as PageLocalized['ogImage']) ?? null }, 'ogImage')
                        }
                    />
                )}
            </div>
            <SettingSwitch
                label={text.noIndex}
                help={text.noIndexHelp}
                checked={localized.noIndex}
                onChange={(noIndex) => onChange({ noIndex }, 'noIndex')}
            />
        </div>
    );
};
