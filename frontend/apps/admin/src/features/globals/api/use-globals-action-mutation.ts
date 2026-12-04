import { useMutation, useQueryClient } from '@tanstack/react-query';
import { type ApiClient, useApiClient } from '@/lib/api/client';
import type { GlobalsDetail } from '../types';
import { refreshAfterGlobalsChange } from './refresh-after-globals-change';
import { toGlobalsDetail } from './to-globals-detail';

type GlobalsActionRequest = (api: ApiClient) => Promise<Parameters<typeof toGlobalsDetail>[0]>;

/**
 * Publish, discard and restore share this shape: a POST that answers with the globals. With
 * `inlineValidation` (publish) a 400 with issues is shown by the caller instead of toasted.
 */
export const useGlobalsActionMutation = (request: GlobalsActionRequest, inlineValidation = false) => {
    const api = useApiClient();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (): Promise<GlobalsDetail> => toGlobalsDetail(await request(api)),
        meta: { inlineValidation },
        onSuccess: (detail) => refreshAfterGlobalsChange(queryClient, detail),
    });
};
