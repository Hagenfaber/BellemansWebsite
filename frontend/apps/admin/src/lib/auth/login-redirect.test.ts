import { describe, expect, it, type Mock, vi } from 'vitest';
import {
    LOGIN_ATTEMPT_WINDOW_MS,
    type LoginRedirectDeps,
    MAX_LOGIN_ATTEMPTS,
    redirectToLogin,
    resetLoginAttempts,
} from './login-redirect';

const memoryStorage = () => {
    const values = new Map<string, string>();
    return {
        getItem: (key: string) => values.get(key) ?? null,
        setItem: (key: string, value: string) => void values.set(key, value),
        removeItem: (key: string) => void values.delete(key),
    };
};

const deps = (now = 1_000_000): LoginRedirectDeps & { assign: Mock<(href: string) => void> } => ({
    assign: vi.fn<(href: string) => void>(),
    storage: memoryStorage(),
    now: () => now,
});

describe('redirectToLogin', () => {
    it('sends the browser to the BFF login with the page as the return URL', () => {
        const browser = deps();

        expect(redirectToLogin('/content/home?lang=en', browser)).toBe(true);
        expect(browser.assign).toHaveBeenCalledWith('/bff/login?returnUrl=%2Fcontent%2Fhome%3Flang%3Den');
    });

    it('stops a login loop: no redirect once the attempts within the window run out', () => {
        const browser = deps();
        for (let attempt = 0; attempt < MAX_LOGIN_ATTEMPTS; attempt++) {
            redirectToLogin('/', browser);
        }

        expect(redirectToLogin('/', browser)).toBe(false);
        expect(browser.assign).toHaveBeenCalledTimes(MAX_LOGIN_ATTEMPTS);
    });

    it('forgets attempts older than the window', () => {
        let now = 1_000_000;
        const browser = { ...deps(), now: () => now };
        for (let attempt = 0; attempt < MAX_LOGIN_ATTEMPTS; attempt++) {
            redirectToLogin('/', browser);
        }

        now += LOGIN_ATTEMPT_WINDOW_MS;

        expect(redirectToLogin('/', browser)).toBe(true);
    });

    it('starts a fresh budget after a confirmed session', () => {
        const browser = deps();
        for (let attempt = 0; attempt < MAX_LOGIN_ATTEMPTS; attempt++) {
            redirectToLogin('/', browser);
        }

        resetLoginAttempts(browser.storage);

        expect(redirectToLogin('/', browser)).toBe(true);
    });

    it('ignores a corrupt attempt record', () => {
        const browser = deps();
        browser.storage.setItem('admin.login-attempts', '{not json');

        expect(redirectToLogin('/', browser)).toBe(true);
    });
});
