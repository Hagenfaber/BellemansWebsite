import { useMutation, useQueryClient } from '@tanstack/react-query';
import { unwrap } from '@/lib/api/api-error';
import { useApiClient } from '@/lib/api/client';
import type { PageDetail } from '../types';
import { refreshAfterPageChange } from './invalidate-page-reads';
import { toPageDetail } from './to-page-detail';

/** Schedules publishing at `publishAt` (ISO, UTC), or cancels the schedule with null. */
export const useSchedulePageMutation = (pageId: string) => {
    const api = useApiClient();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (publishAt: string | null): Promise<PageDetail> =>
            toPageDetail(
                unwrap(
                    await api.PUT('/api/pages/{id}/schedule', {
                        params: { path: { id: pageId } },
                        body: { publishAt },
                    }),
                ),
            ),
        meta: { inlineValidation: true },
        onSuccess: (detail) => refreshAfterPageChange(queryClient, detail),
    });
};
