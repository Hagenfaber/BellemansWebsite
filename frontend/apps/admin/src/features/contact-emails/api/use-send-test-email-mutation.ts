import { useMutation } from '@tanstack/react-query';
import { unwrap } from '@/lib/api/api-error';
import { useApiClient } from '@/lib/api/client';
import type { ContactEmailTemplate, ContactEmailTestResult } from '../types';

/**
 * Sends the saved template, rendered with the sample message, to the configured recipients (never to a
 * visitor). A provider failure is a normal answer, `success: false`, which the card shows, and so is a
 * 400 such as `contactEmail.notSaved`.
 */
export const useSendTestEmailMutation = () => {
    const api = useApiClient();

    return useMutation({
        meta: { inlineValidation: true },
        mutationFn: async (template: ContactEmailTemplate): Promise<ContactEmailTestResult> =>
            unwrap(
                await api.POST('/api/contact-email-templates/test', {
                    body: { kind: template.kind, languageCode: template.languageCode },
                }),
            ),
    });
};
