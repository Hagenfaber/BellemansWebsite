import { useMutation, useQueryClient } from '@tanstack/react-query';
import { unwrap } from '@/lib/api/api-error';
import { useApiClient } from '@/lib/api/client';
import { queryKeys } from '@/lib/query-keys';
import type { PageSummary } from '../types';

/** Saves the menu order; the list shows the new order at once and rolls back if the save fails. */
export const useReorderPagesMutation = () => {
    const api = useApiClient();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (pages: PageSummary[]): Promise<void> => {
            unwrap(await api.PUT('/api/pages/order', { body: { pageIds: pages.map((page) => page.id) } }));
        },
        onMutate: async (pages) => {
            await queryClient.cancelQueries({ queryKey: queryKeys.pages.list });
            const previous = queryClient.getQueryData<PageSummary[]>(queryKeys.pages.list);
            queryClient.setQueryData(
                queryKeys.pages.list,
                pages.map((page, index) => ({ ...page, sortOrder: index })),
            );
            return { previous };
        },
        onError: (_error, _pages, context) => queryClient.setQueryData(queryKeys.pages.list, context?.previous),
        onSettled: () => queryClient.invalidateQueries({ queryKey: queryKeys.pages.list }),
    });
};
