import { LoadingBlock, QueryErrorMessage } from '@/components/feedback';
import { PageHeader } from '@/components/layout';
import { useLanguagesQuery } from '@/features/languages/api';
import { useContactEmailTemplatesQuery } from '../api/use-contact-email-templates-query';
import { CONTACT_EMAILS_TEXT } from '../utils/contact-emails-text';
import { ContactEmailsEditor } from './contact-emails-editor';

/** "E-mailsjablonen", for content admins only (the route guards it, the API enforces it). */
export const ContactEmailsPage = () => {
    const query = useContactEmailTemplatesQuery();
    const languages = useLanguagesQuery();

    return (
        <>
            <PageHeader title={CONTACT_EMAILS_TEXT.heading} description={<p>{CONTACT_EMAILS_TEXT.intro}</p>} />
            {query.isPending && <LoadingBlock rows={6} />}
            {query.error && (
                <QueryErrorMessage
                    error={query.error}
                    message={CONTACT_EMAILS_TEXT.loadFailed}
                    onRetry={() => void query.refetch()}
                />
            )}
            {query.data && <ContactEmailsEditor templates={query.data} languages={languages.data ?? []} />}
        </>
    );
};
