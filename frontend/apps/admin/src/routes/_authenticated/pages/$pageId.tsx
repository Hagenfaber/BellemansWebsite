import { createFileRoute } from '@tanstack/react-router';
import { PageBuilderPage } from '@/features/pages/components';
import { builderSearchSchema, PAGES_TEXT } from '@/features/pages/utils';
import { APP_TEXT } from '@/lib/ui-text';

/** `?lang=en&tab=seo`: the language translated next to the default one and the open panel, so a link opens the same view. */
export const Route = createFileRoute('/_authenticated/pages/$pageId')({
    validateSearch: builderSearchSchema,
    head: () => ({ meta: [{ title: APP_TEXT.documentTitle(PAGES_TEXT.builder.documentTitle) }] }),
    component: PageBuilderRoute,
});

function PageBuilderRoute() {
    const { pageId } = Route.useParams();
    const search = Route.useSearch();
    const navigate = Route.useNavigate();

    // Keyed by page: another page starts with a fresh document, history and autosave state.
    return (
        <PageBuilderPage
            key={pageId}
            pageId={pageId}
            search={search}
            onSearchChange={(next) => navigate({ search: (current) => ({ ...current, ...next }), replace: true })}
        />
    );
}
