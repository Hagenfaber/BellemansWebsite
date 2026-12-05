import { keepPreviousData, skipToken, useQuery } from '@tanstack/react-query';
import { unwrap } from '@/lib/api/api-error';
import { useApiClient } from '@/lib/api/client';
import { queryKeys } from '@/lib/query-keys';
import type { ContactEmailPreview, ContactEmailPreviewRequest } from '../types';
import { PREVIEW_GC_TIME_MS } from '../utils/contact-email-rules';

/**
 * The subject and html rendered by the API with its fixed sample message. Nothing is asked without a
 * request; while the next preview renders, the previous one stays on screen.
 */
export const useContactEmailPreviewQuery = (request: ContactEmailPreviewRequest | undefined) => {
    const api = useApiClient();

    return useQuery({
        queryKey: queryKeys.contactEmails.preview(request ?? null),
        queryFn: request
            ? async (): Promise<ContactEmailPreview> =>
                  unwrap(await api.POST('/api/contact-email-templates/preview', { body: request }))
            : skipToken,
        placeholderData: keepPreviousData,
        gcTime: PREVIEW_GC_TIME_MS,
    });
};
