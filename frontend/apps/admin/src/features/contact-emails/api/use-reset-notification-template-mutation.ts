import { useMutation, useQueryClient } from '@tanstack/react-query';
import { unwrap } from '@/lib/api/api-error';
import { useApiClient } from '@/lib/api/client';
import { queryKeys } from '@/lib/query-keys';
import { CONTACT_EMAILS_TEXT } from '../utils/contact-emails-text';

/**
 * Deletes the stored notification template, so the built-in default applies again. Settles only once
 * the templates are fetched again, so the editor shows the default straight away.
 */
export const useResetNotificationTemplateMutation = () => {
    const api = useApiClient();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (): Promise<void> => {
            unwrap(await api.DELETE('/api/contact-email-templates/notification'));
        },
        meta: { successMessage: CONTACT_EMAILS_TEXT.reset.done },
        onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.contactEmails.templates }),
    });
};
