import { useMutation, useQueryClient } from '@tanstack/react-query';
import { unwrap } from '@/lib/api/api-error';
import { useApiClient } from '@/lib/api/client';
import { queryKeys } from '@/lib/query-keys';
import type { ContactEmailTemplate, ContactEmailTemplates, TemplateDraft } from '../types';
import { CONTACT_EMAILS_TEXT } from '../utils/contact-emails-text';
import { replaceTemplate } from '../utils/template-draft';

export type SaveContactEmailTemplateInput = {
    template: ContactEmailTemplate;
    draft: TemplateDraft;
};

/**
 * Saves the notification, or one language's auto-reply. The saved template replaces the cached one at
 * once, so the editor never flashes the old version; a 400 is shown on the fields by the caller.
 */
export const useSaveContactEmailTemplateMutation = () => {
    const api = useApiClient();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ template, draft }: SaveContactEmailTemplateInput): Promise<ContactEmailTemplate> => {
            const { enabled, subject, html } = draft;
            if (template.kind === 'notification') {
                return unwrap(await api.PUT('/api/contact-email-templates/notification', { body: { subject, html } }));
            }

            return unwrap(
                await api.PUT('/api/contact-email-templates/auto-reply/{languageCode}', {
                    params: { path: { languageCode: template.languageCode ?? '' } },
                    body: { enabled, subject, html },
                }),
            );
        },
        meta: { successMessage: CONTACT_EMAILS_TEXT.save.done, inlineValidation: true },
        onSuccess: (saved) =>
            queryClient.setQueryData<ContactEmailTemplates>(queryKeys.contactEmails.templates, (templates) =>
                templates ? replaceTemplate(templates, saved) : templates,
            ),
    });
};
