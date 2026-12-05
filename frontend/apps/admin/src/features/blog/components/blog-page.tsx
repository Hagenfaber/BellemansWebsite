import { Card, CardContent } from '@brickhouse/ui/ui/card';
import { LoadingBlock, QueryErrorMessage } from '@/components/feedback';
import { PageHeader } from '@/components/layout';
import { useSiteLanguages } from '@/features/languages/hooks';
import { usePagesQuery } from '@/features/pages/api';
import type { PageSummary } from '@/features/pages/types';
import { blogPageCandidates } from '@/features/pages/utils';
import { BLOG_TEXT } from '../utils/blog-text';
import { blogFilterOptions, postRows } from '../utils/post-rows';
import { BlogFilter } from './blog-filter';
import { CreatePostDialog } from './create-post-dialog';
import { PostsTable } from './posts-table';

type BlogPageProps = {
    /** The blog page the list is filtered on, from `?blog=`. */
    blogId: string | undefined;
    onBlogChange: (blogId: string | undefined) => void;
};

/** Every post of the site, newest first, optionally one blog page's; "New article" creates one. */
export const BlogPage = ({ blogId, onBlogChange }: BlogPageProps) => {
    const pages = usePagesQuery();
    const { defaultLanguage, error: languagesError } = useSiteLanguages();
    const error = pages.error ?? languagesError;
    const ready = pages.data && defaultLanguage ? { pages: pages.data, defaultLanguage } : undefined;

    return (
        <>
            <PageHeader title={BLOG_TEXT.heading} description={BLOG_TEXT.intro}>
                {ready && (
                    <CreatePostDialog pages={ready.pages} defaultLanguage={ready.defaultLanguage} blogId={blogId} />
                )}
            </PageHeader>
            {error && (
                <QueryErrorMessage error={error} message={BLOG_TEXT.loadFailed} onRetry={() => void pages.refetch()} />
            )}
            {!error && !ready && <LoadingBlock rows={5} />}
            {ready && <BlogList {...ready} blogId={blogId} onBlogChange={onBlogChange} />}
        </>
    );
};

type BlogListProps = BlogPageProps & {
    pages: PageSummary[];
    defaultLanguage: string;
};

const BlogList = ({ pages, defaultLanguage, blogId, onBlogChange }: BlogListProps) => {
    const rows = postRows(pages, defaultLanguage, blogId);
    const options = blogFilterOptions(pages, defaultLanguage, blogId);

    if (blogPageCandidates(pages).length === 0) {
        return <p className="text-sm text-muted-foreground">{BLOG_TEXT.noBlogPages}</p>;
    }

    return (
        <Card className="py-2">
            <CardContent className="space-y-4 px-2 py-2 sm:px-4">
                {options.length > 1 || blogId ? (
                    <BlogFilter options={options} value={blogId} onChange={onBlogChange} />
                ) : null}
                {rows.length === 0 ? (
                    <p className="px-1 py-2 text-sm text-muted-foreground">
                        {blogId ? BLOG_TEXT.emptyFiltered : BLOG_TEXT.empty}
                    </p>
                ) : (
                    <PostsTable rows={rows} pages={pages} defaultLanguage={defaultLanguage} />
                )}
            </CardContent>
        </Card>
    );
};
