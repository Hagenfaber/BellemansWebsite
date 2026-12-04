import { describe, expect, it, vi } from 'vitest';
import { ApiError, UnauthorizedError } from './api/api-error';
import { createAppQueryClient } from './query-client';
import { APP_TEXT } from './ui-text';

const notifier = () => ({ error: vi.fn(), success: vi.fn() });

const runMutation = async (
    client: ReturnType<typeof createAppQueryClient>,
    outcome: () => Promise<unknown>,
    meta?: { inlineValidation?: boolean; successMessage?: string; handlesErrors?: boolean },
) => {
    const mutation = client.getMutationCache().build(client, { mutationFn: outcome, meta });
    await mutation.execute(undefined).catch(() => undefined);
};

describe('createAppQueryClient', () => {
    it('toasts a 403 as missing rights', async () => {
        const toast = notifier();
        const client = createAppQueryClient(toast);

        await runMutation(client, () => Promise.reject(new ApiError(403, undefined)), { inlineValidation: true });

        expect(toast.error).toHaveBeenCalledWith(APP_TEXT.errors.forbidden);
    });

    it('leaves a 400 to a caller that shows it next to the field', async () => {
        const toast = notifier();
        const client = createAppQueryClient(toast);

        await runMutation(client, () => Promise.reject(new ApiError(400, { errors: {} })), { inlineValidation: true });

        expect(toast.error).not.toHaveBeenCalled();
    });

    it('toasts a 400 when the caller does not show it', async () => {
        const toast = notifier();
        const client = createAppQueryClient(toast);

        await runMutation(client, () => Promise.reject(new ApiError(400, { detail: 'Bad.' })));

        expect(toast.error).toHaveBeenCalledWith(APP_TEXT.errors.saveFailed, { description: 'Bad.' });
    });

    it('stays silent for a mutation that reports its own failures', async () => {
        const toast = notifier();
        const client = createAppQueryClient(toast);

        await runMutation(client, () => Promise.reject(new ApiError(502, undefined)), { handlesErrors: true });

        expect(toast.error).not.toHaveBeenCalled();
    });

    it('stays silent on a lost session: the login redirect is already under way', async () => {
        const toast = notifier();
        const client = createAppQueryClient(toast);

        await runMutation(client, () => Promise.reject(new UnauthorizedError()));

        expect(toast.error).not.toHaveBeenCalled();
    });

    it('toasts the success message a mutation asks for', async () => {
        const toast = notifier();
        const client = createAppQueryClient(toast);

        await runMutation(client, () => Promise.resolve('ok'), { successMessage: 'Opgeslagen.' });

        expect(toast.success).toHaveBeenCalledWith('Opgeslagen.');
    });

    it('does not retry a query that failed with a 4xx', async () => {
        const client = createAppQueryClient(notifier());
        const queryFn = vi.fn(() => Promise.reject(new ApiError(403, undefined)));

        await client.fetchQuery({ queryKey: ['forbidden'], queryFn }).catch(() => undefined);

        expect(queryFn).toHaveBeenCalledTimes(1);
    });
});
