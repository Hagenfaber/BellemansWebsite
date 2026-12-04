import { describe, expect, it } from 'vitest';
import { hasCapability, ROLES } from './roles';

describe('hasCapability', () => {
    it('lets a content editor edit content but not manage languages', () => {
        expect(hasCapability([ROLES.editor], 'editContent')).toBe(true);
        expect(hasCapability([ROLES.editor], 'manageLanguages')).toBe(false);
    });

    it('lets a content admin do both, also without the editor role', () => {
        expect(hasCapability([ROLES.admin], 'editContent')).toBe(true);
        expect(hasCapability([ROLES.admin], 'manageLanguages')).toBe(true);
    });

    it('grants nothing without a content role', () => {
        expect(hasCapability([], 'editContent')).toBe(false);
        expect(hasCapability(['offline_access', 'uma_authorization'], 'manageLanguages')).toBe(false);
    });
});
