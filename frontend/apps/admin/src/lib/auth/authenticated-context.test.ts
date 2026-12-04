import { QueryClient } from '@tanstack/react-query';
import { describe, expect, it, vi } from 'vitest';
import { LoginLoopError, loadAuthenticatedContext } from './authenticated-context';
import { ROLES } from './roles';
import type { Session } from './session';

const editor: Session = { name: 'Editor', email: 'editor@example.test', roles: [ROLES.editor] };

const load = (session: Session | null, redirect = vi.fn(() => true), onSignedIn = vi.fn()) =>
    loadAuthenticatedContext({
        queryClient: new QueryClient(),
        returnUrl: '/content/home?lang=en',
        getSession: async () => session,
        getConfig: async () => ({ websiteUrl: 'https://www.site.test' }),
        redirect,
        onSignedIn,
    });

/** Resolves to 'pending' when the promise has not settled by the next macrotask. */
const settledState = (promise: Promise<unknown>) =>
    Promise.race([
        promise.then(
            () => 'resolved',
            () => 'rejected',
        ),
        new Promise((resolve) => setTimeout(() => resolve('pending'), 20)),
    ]);

describe('loadAuthenticatedContext', () => {
    it('returns the session and what it allows', async () => {
        const onSignedIn = vi.fn();

        const { auth, config } = await load(editor, vi.fn(), onSignedIn);

        expect(auth.session).toEqual(editor);
        expect(config).toEqual({ websiteUrl: 'https://www.site.test' });
        expect(auth.can('editContent')).toBe(true);
        expect(auth.can('manageLanguages')).toBe(false);
        expect(onSignedIn).toHaveBeenCalledTimes(1);
    });

    it('sends the browser to the login with the page being opened, and renders nothing meanwhile', async () => {
        const redirect = vi.fn(() => true);

        const promise = load(null, redirect);

        expect(await settledState(promise)).toBe('pending');
        expect(redirect).toHaveBeenCalledWith('/content/home?lang=en');
    });

    it('fails with LoginLoopError when the redirect is refused as a loop', async () => {
        await expect(
            load(
                null,
                vi.fn(() => false),
            ),
        ).rejects.toBeInstanceOf(LoginLoopError);
    });
});
