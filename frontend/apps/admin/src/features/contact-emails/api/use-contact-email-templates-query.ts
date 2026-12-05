import { useQuery } from '@tanstack/react-query';
import { unwrap } from '@/lib/api/api-error';
import { useApiClient } from '@/lib/api/client';
import { queryKeys } from '@/lib/query-keys';
import type { ContactEmailTemplates } from '../types';

/** The notification template, one auto-reply per site language, and the placeholders they may use. */
export const useContactEmailTemplatesQuery = () => {
    const api = useApiClient();

    return useQuery({
        queryKey: queryKeys.contactEmails.templates,
        queryFn: async (): Promise<ContactEmailTemplates> => unwrap(await api.GET('/api/contact-email-templates')),
    });
};
