import { isRedirect } from '@tanstack/react-router';
import { describe, expect, it } from 'vitest';
import type { AuthContext } from './authenticated-context';
import { requireCapability } from './require-capability';
import { type Capability, hasCapability, ROLES } from './roles';

const authFor = (roles: string[]): AuthContext => ({
    session: { name: 'Test', email: null, roles },
    can: (capability: Capability) => hasCapability(roles, capability),
});

const thrownBy = (fn: () => void): unknown => {
    try {
        fn();
    } catch (error) {
        return error;
    }

    return undefined;
};

describe('requireCapability', () => {
    it('sends an editor from the languages page to the dashboard', () => {
        const error = thrownBy(() => requireCapability({ auth: authFor([ROLES.editor]) }, 'manageLanguages'));

        expect(isRedirect(error)).toBe(true);
        expect(error).toMatchObject({ options: { to: '/' } });
    });

    it('lets an admin through', () => {
        expect(() => requireCapability({ auth: authFor([ROLES.admin]) }, 'manageLanguages')).not.toThrow();
    });

    it('redirects when there is no auth context at all', () => {
        expect(isRedirect(thrownBy(() => requireCapability({}, 'editContent')))).toBe(true);
    });
});
