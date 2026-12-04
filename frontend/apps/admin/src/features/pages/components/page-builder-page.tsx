import { useState } from 'react';
import { LoadingBlock, QueryErrorMessage } from '@/components/feedback';
import { useContentModelQuery } from '@/features/content-model/api';
import { CONTENT_MODEL_TEXT } from '@/features/content-model/utils';
import { useFeaturesQuery } from '@/features/editor/api';
import { useLanguagesQuery } from '@/features/languages/api';
import { HTTP_STATUS, hasStatus } from '@/lib/api/api-error';
import { usePageQuery } from '../api/use-page-query';
import { usePagesQuery } from '../api/use-pages-query';
import type { PageDetail } from '../types';
import type { BuilderSearch } from '../utils/builder-search';
import { PAGES_TEXT } from '../utils/pages-text';
import { PageBuilder } from './page-builder';

type PageBuilderPageProps = {
    pageId: string;
    search: BuilderSearch;
    onSearchChange: (next: Partial<BuilderSearch>) => void;
};

/**
 * Loads what the builder needs (the page, the section library, languages, pages for links, features)
 * and starts it once. Later answers about the page reach the builder through its own actions.
 */
export const PageBuilderPage = ({ pageId, search, onSearchChange }: PageBuilderPageProps) => {
    const page = usePageQuery(pageId);
    const model = useContentModelQuery();
    const languages = useLanguagesQuery();
    const pages = usePagesQuery();
    const features = useFeaturesQuery();
    const [initial, setInitial] = useState<PageDetail>();
    if (!initial && page.data && page.isFetchedAfterMount) {
        setInitial(page.data);
    }

    if (hasStatus(page.error, HTTP_STATUS.notFound)) {
        return <p className="rounded-xl border border-border bg-card p-6 text-sm">{PAGES_TEXT.builder.notFound}</p>;
    }

    const error = page.error ?? model.error ?? languages.error ?? pages.error;
    if (error) {
        const message = model.error ? CONTENT_MODEL_TEXT.loadFailed : PAGES_TEXT.builder.loadFailed;
        return <QueryErrorMessage error={error} message={message} onRetry={() => void page.refetch()} />;
    }

    if (!initial || !model.data || !languages.data || !pages.data) {
        return <LoadingBlock rows={6} />;
    }

    return (
        <PageBuilder
            initial={initial}
            model={model.data}
            languages={languages.data}
            pages={pages.data}
            machineTranslation={features.data?.machineTranslation === true}
            search={search}
            onSearchChange={onSearchChange}
        />
    );
};
