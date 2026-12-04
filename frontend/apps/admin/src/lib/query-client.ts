import { type Mutation, MutationCache, QueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { HTTP_STATUS, hasStatus, isClientError, UnauthorizedError } from '@/lib/api/api-error';
import { isValidationError } from '@/lib/api/problem-details';
import { APP_TEXT } from '@/lib/ui-text';

declare module '@tanstack/react-query' {
    interface Register {
        mutationMeta: {
            /** Toasted when the mutation succeeds. */
            successMessage?: string;
            /** The caller shows 400/409 messages next to the field, so no toast for those. */
            inlineValidation?: boolean;
            /** The caller reports every failure itself, so no toast at all. */
            handlesErrors?: boolean;
        };
    }
}

const STALE_TIME_MS = 30_000;
const MAX_RETRIES = 2;

type Notifier = Pick<typeof toast, 'error' | 'success'>;

type AnyMutation = Mutation<unknown, unknown, unknown, unknown>;

const notifyMutationError = (notifier: Notifier, error: unknown, mutation: AnyMutation) => {
    if (error instanceof UnauthorizedError || mutation.meta?.handlesErrors) {
        return;
    }

    if (hasStatus(error, HTTP_STATUS.forbidden)) {
        notifier.error(APP_TEXT.errors.forbidden);
        return;
    }

    if (mutation.meta?.inlineValidation && isValidationError(error)) {
        return;
    }

    notifier.error(APP_TEXT.errors.saveFailed, { description: error instanceof Error ? error.message : undefined });
};

const notifyMutationSuccess = (notifier: Notifier, mutation: AnyMutation) => {
    const message = mutation.meta?.successMessage;
    if (message) {
        notifier.success(message);
    }
};

/**
 * The query client: no retry for a 4xx (the answer will not change), a toast for a failed or
 * forbidden mutation unless its caller shows the validation errors itself, and an optional success
 * toast per mutation (`meta.successMessage`).
 */
export const createAppQueryClient = (notifier: Notifier = toast): QueryClient =>
    new QueryClient({
        defaultOptions: {
            queries: {
                staleTime: STALE_TIME_MS,
                retry: (failureCount, error) => !isClientError(error) && failureCount < MAX_RETRIES,
            },
            mutations: { retry: false },
        },
        mutationCache: new MutationCache({
            onError: (error, _variables, _context, mutation) => notifyMutationError(notifier, error, mutation),
            onSuccess: (_data, _variables, _context, mutation) => notifyMutationSuccess(notifier, mutation),
        }),
    });
