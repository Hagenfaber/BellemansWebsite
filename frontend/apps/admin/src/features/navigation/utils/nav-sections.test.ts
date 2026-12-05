import { describe, expect, it } from 'vitest';
import { type Capability, hasCapability, ROLES } from '@/lib/auth/roles';
import { NAV_SECTIONS, visibleSections } from './nav-sections';
import { roleLabel } from './role-label';

const canFor =
    (roles: string[]) =>
    (capability: Capability): boolean =>
        hasCapability(roles, capability);

const linkTargets = (roles: string[]) =>
    visibleSections(canFor(roles)).flatMap((section) => section.links.map((link) => link.to));

describe('visibleSections', () => {
    it('shows a content admin languages and redirects', () => {
        expect(linkTargets([ROLES.editor, ROLES.admin])).toEqual([
            '/',
            '/pages',
            '/blog',
            '/globals/theme',
            '/globals/organization',
            '/globals',
            '/media',
            '/messages',
            '/messages/templates',
            '/languages',
            '/redirects',
        ]);
    });

    it('hides the admin pages, and their now empty section, from a content editor', () => {
        expect(linkTargets([ROLES.editor])).toEqual([
            '/',
            '/pages',
            '/blog',
            '/globals/theme',
            '/globals/organization',
            '/globals',
            '/media',
        ]);
        expect(visibleSections(canFor([ROLES.editor])).map((section) => section.id)).toEqual(['overview', 'website']);
    });

    it('leaves the specification untouched', () => {
        visibleSections(() => false);

        expect(NAV_SECTIONS.find((section) => section.id === 'settings')?.links).toHaveLength(2);
    });
});

describe('roleLabel', () => {
    it('names the strongest role', () => {
        expect(roleLabel([ROLES.editor, ROLES.admin])).toBe('Beheerder');
        expect(roleLabel([ROLES.editor])).toBe('Redacteur');
        expect(roleLabel([])).toBe('Geen rol');
    });
});
