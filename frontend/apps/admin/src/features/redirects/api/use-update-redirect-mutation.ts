import { useMutation, useQueryClient } from '@tanstack/react-query';
import { unwrap } from '@/lib/api/api-error';
import { useApiClient } from '@/lib/api/client';
import type { Redirect } from '../types';
import { redirectSchema } from '../utils/redirect-schema';
import type { RedirectFormValues } from '../utils/validate-redirect';
import { invalidateRedirectReads } from './invalidate-redirect-reads';

export type UpdateRedirectInput = RedirectFormValues & { id: string };

/** Changes a redirect; an automatic one becomes a manual one. A 400 or 409 is shown on the form. */
export const useUpdateRedirectMutation = () => {
    const api = useApiClient();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ id, ...input }: UpdateRedirectInput): Promise<Redirect> =>
            unwrap(
                await api.PUT('/api/redirects/{id}', {
                    params: { path: { id } },
                    body: redirectSchema.parse(input),
                }),
            ),
        meta: { inlineValidation: true },
        onSuccess: () => invalidateRedirectReads(queryClient),
    });
};
