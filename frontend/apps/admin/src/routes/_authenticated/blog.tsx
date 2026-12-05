import { createFileRoute } from '@tanstack/react-router';
import { BlogPage } from '@/features/blog/components';
import { BLOG_TEXT, blogSearchSchema } from '@/features/blog/utils';
import { APP_TEXT } from '@/lib/ui-text';

/** `?blog=<page id>`: the posts of one blog page, so the pages overview and the editor can link to them. */
export const Route = createFileRoute('/_authenticated/blog')({
    validateSearch: blogSearchSchema,
    head: () => ({ meta: [{ title: APP_TEXT.documentTitle(BLOG_TEXT.heading) }] }),
    component: BlogRoute,
});

function BlogRoute() {
    const { blog } = Route.useSearch();
    const navigate = Route.useNavigate();

    return <BlogPage blogId={blog} onBlogChange={(next) => navigate({ search: next ? { blog: next } : {} })} />;
}
