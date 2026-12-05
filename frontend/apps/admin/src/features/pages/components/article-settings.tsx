import { Input } from '@brickhouse/ui/ui/input';
import { Label } from '@brickhouse/ui/ui/label';
import { Link } from '@tanstack/react-router';
import { Newspaper } from 'lucide-react';
import { useId } from 'react';
import { parseFields } from '@/features/content-model/utils';
import { FieldIssues, ImageControl } from '@/features/editor/components';
import { useEditorContext } from '@/features/editor/context';
import type { PageLocalized, PostMeta } from '@/features/editor/types';
import { issuesAt, localizedPath } from '@/features/editor/utils';
import { PAGES_TEXT } from '../utils/pages-text';
import { EXCERPT_MAX_LENGTH } from '../utils/posts';
import { SettingTextField } from './setting-text-field';

/** The post's cover image: an image field like any other, outside the section values. */
const [COVER_IMAGE_FIELD] = parseFields([
    { name: 'coverImage', kind: 'image', label: 'coverImage', translatable: false },
]);

export type ArticleInfo = {
    blogId: string | undefined;
    blogLabel: string | undefined;
};

type ArticleSettingsProps = {
    article: ArticleInfo;
    post: PostMeta | null | undefined;
    /** The language whose excerpt is edited, the one chosen in the SEO panel. */
    language: string;
    localized: PageLocalized;
    onPostChange: (patch: Partial<PostMeta>, key: keyof PostMeta) => void;
    onExcerptChange: (excerpt: string) => void;
};

/** A post's own settings: its date, cover image, blog page and the excerpt in the chosen language. */
export const ArticleSettings = ({
    article,
    post,
    language,
    localized,
    onPostChange,
    onExcerptChange,
}: ArticleSettingsProps) => {
    const { languageName, issues } = useEditorContext();
    const dateId = useId();
    const coverId = useId();
    const text = PAGES_TEXT.post;
    const dateIssues = issuesAt(issues, 'post.date');

    return (
        <section
            aria-labelledby={`${dateId}-heading`}
            className="grid gap-4 rounded-xl border border-border bg-muted/40 p-4"
        >
            <div className="grid gap-1">
                <h3 id={`${dateId}-heading`} className="flex items-center gap-2 text-sm font-semibold text-primary">
                    <Newspaper className="size-4" aria-hidden="true" />
                    {text.heading}
                </h3>
                <p className="text-xs text-muted-foreground">{text.intro}</p>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
                <div className="grid content-start gap-4">
                    <div className="grid gap-1.5">
                        <Label htmlFor={dateId}>{text.date}</Label>
                        <p id={`${dateId}-help`} className="text-xs text-muted-foreground">
                            {text.dateHelp}
                        </p>
                        <Input
                            id={dateId}
                            type="date"
                            value={post?.date ?? ''}
                            onChange={(event) => onPostChange({ date: event.target.value }, 'date')}
                            aria-invalid={dateIssues.length > 0}
                            aria-describedby={`${dateId}-help ${dateId}-issues`}
                            className="w-fit bg-card"
                        />
                        <FieldIssues id={`${dateId}-issues`} issues={dateIssues} />
                    </div>
                    <div className="grid gap-1">
                        <span className="text-sm font-medium">{text.blogPage}</span>
                        {article.blogId ? (
                            <Link
                                to="/blog"
                                search={{ blog: article.blogId }}
                                className="w-fit text-sm text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                                {article.blogLabel ?? text.unknownBlogPage}
                            </Link>
                        ) : (
                            <span className="text-sm">{text.unknownBlogPage}</span>
                        )}
                        <p className="text-xs text-muted-foreground">{text.blogPageHelp}</p>
                    </div>
                </div>
                <div className="grid content-start gap-1.5">
                    <Label htmlFor={coverId}>{text.coverImage}</Label>
                    <p className="text-xs text-muted-foreground">{text.coverImageHelp}</p>
                    {COVER_IMAGE_FIELD && (
                        <ImageControl
                            id={coverId}
                            field={COVER_IMAGE_FIELD}
                            language={language}
                            value={post?.coverImage ?? undefined}
                            invalid={false}
                            onChange={(value) =>
                                onPostChange({ coverImage: (value as PostMeta['coverImage']) ?? null }, 'coverImage')
                            }
                        />
                    )}
                </div>
            </div>
            <SettingTextField
                label={text.excerpt(languageName(language))}
                help={text.excerptHelp}
                value={localized.excerpt ?? ''}
                idealLength={EXCERPT_MAX_LENGTH}
                issues={issuesAt(issues, localizedPath(language, 'excerpt'))}
                multiline
                onChange={onExcerptChange}
            />
        </section>
    );
};
