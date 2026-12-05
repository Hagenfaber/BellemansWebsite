import { LoadingBlock, QueryErrorMessage } from '@/components/feedback';
import { PageHeader } from '@/components/layout';
import { useSiteLanguages } from '@/features/languages/hooks';
import { usePagesQuery } from '../api/use-pages-query';
import { PAGES_TEXT } from '../utils/pages-text';
import { isPost } from '../utils/posts';
import { CreatePageDialog } from './create-page-dialog';
import { PagesList } from './pages-list';

/** Every page of the site: status, menu order, create, duplicate and (for admins) delete. */
export const PagesPage = () => {
    const pages = usePagesQuery();
    const { defaultLanguage, error: languagesError } = useSiteLanguages();
    const error = pages.error ?? languagesError;
    const text = PAGES_TEXT.overview;

    return (
        <>
            <PageHeader title={text.heading} description={text.intro}>
                {defaultLanguage && <CreatePageDialog defaultLanguage={defaultLanguage} />}
            </PageHeader>
            {error && (
                <QueryErrorMessage error={error} message={text.loadFailed} onRetry={() => void pages.refetch()} />
            )}
            {!error && (!pages.data || !defaultLanguage) && <LoadingBlock rows={5} />}
            {pages.data && defaultLanguage && !pages.data.some((page) => !isPost(page)) && (
                <p className="text-sm text-muted-foreground">{text.empty}</p>
            )}
            {pages.data && defaultLanguage && <PagesList pages={pages.data} defaultLanguage={defaultLanguage} />}
        </>
    );
};
