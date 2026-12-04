import { useMutation, useQueryClient } from '@tanstack/react-query';
import { unwrap } from '@/lib/api/api-error';
import { useApiClient } from '@/lib/api/client';
import type { Redirect } from '../types';
import { redirectSchema } from '../utils/redirect-schema';
import type { RedirectFormValues } from '../utils/validate-redirect';
import { invalidateRedirectReads } from './invalidate-redirect-reads';

/** Adds a manual redirect, with both paths normalised. A 400 or 409 is shown on the form, not as a toast. */
export const useCreateRedirectMutation = () => {
    const api = useApiClient();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (input: RedirectFormValues): Promise<Redirect> =>
            unwrap(await api.POST('/api/redirects', { body: redirectSchema.parse(input) })),
        meta: { inlineValidation: true },
        onSuccess: () => invalidateRedirectReads(queryClient),
    });
};
