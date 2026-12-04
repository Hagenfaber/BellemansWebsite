import { Card, CardContent } from '@brickhouse/ui/ui/card';
import { LoadingBlock, QueryErrorMessage } from '@/components/feedback';
import { PageHeader } from '@/components/layout';
import { useLanguagesQuery } from '../api/use-languages-query';
import { LANGUAGES_TEXT } from '../utils/languages-text';
import { AddLanguageDialog } from './add-language-dialog';
import { LanguagesTable } from './languages-table';

/** Language management, for content admins only (the route guards it, the API enforces it). */
export const LanguagesPage = () => {
    const { data: languages, error, isPending, refetch } = useLanguagesQuery();

    return (
        <>
            <PageHeader title={LANGUAGES_TEXT.heading} description={LANGUAGES_TEXT.intro}>
                <AddLanguageDialog />
            </PageHeader>
            <Card className="py-2">
                <CardContent className="px-2">
                    {isPending && <LoadingBlock rows={2} />}
                    {error && <QueryErrorMessage error={error} message={LANGUAGES_TEXT.loadFailed} onRetry={refetch} />}
                    {languages && <LanguagesTable languages={languages} />}
                </CardContent>
            </Card>
        </>
    );
};
