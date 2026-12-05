import { describe, expect, it } from 'vitest';
import { type Capability, hasCapability, ROLES } from '@/lib/auth/roles';
import type { ActivityEntry } from '../types';
import { activityTarget } from './activity-target';
import { ACTIVITY_TEXT } from './activity-text';

const PAGE_ID = '0193a6a0-0000-7000-8000-000000000001';

const canFor =
    (roles: string[]) =>
    (capability: Capability): boolean =>
        hasCapability(roles, capability);

const admin = canFor([ROLES.editor, ROLES.admin]);
const editor = canFor([ROLES.editor]);

const entry = (overrides: Partial<ActivityEntry>): ActivityEntry => ({
    at: '2026-12-04T14:00:00Z',
    user: 'Jonas',
    action: 'page.published',
    targetType: 'page',
    targetId: PAGE_ID,
    targetLabel: 'Over ons',
    ...overrides,
});

describe('activityTarget', () => {
    it('opens a page in the builder', () => {
        expect(activityTarget(entry({}), editor)).toEqual({
            label: 'Over ons',
            link: { to: '/pages/$pageId', pageId: PAGE_ID },
        });
    });

    it('does not link a deleted page, whatever the code looks like', () => {
        expect(activityTarget(entry({ action: 'page.deleted' }), admin).link).toBeUndefined();
        expect(activityTarget(entry({ action: 'PAGE_DELETED' }), admin).link).toBeUndefined();
    });

    it('opens the page overview for the page order, which has no page id', () => {
        expect(
            activityTarget(entry({ action: 'pages.reordered', targetId: null, targetLabel: 'Pages' }), editor),
        ).toEqual({
            label: ACTIVITY_TEXT.targets.allPages,
            link: { to: '/pages' },
        });
    });

    it('opens the globals under their Dutch name', () => {
        expect(
            activityTarget(entry({ targetType: 'globals', targetId: null, targetLabel: 'Globals' }), editor),
        ).toEqual({ label: ACTIVITY_TEXT.targets.globals, link: { to: '/globals' } });
    });

    it('opens the media library for media', () => {
        expect(activityTarget(entry({ targetType: 'media', targetLabel: 'team.jpg' }), editor)).toEqual({
            label: 'team.jpg',
            link: { to: '/media' },
        });
    });

    it('links redirects only for those who may manage them', () => {
        const redirect = entry({ targetType: 'redirect', targetLabel: '/oud → /nieuw' });

        expect(activityTarget(redirect, admin)).toEqual({ label: '/oud → /nieuw', link: { to: '/redirects' } });
        expect(activityTarget(redirect, editor)).toEqual({ label: '/oud → /nieuw', link: undefined });
    });

    it('links contact messages only for those who may manage them', () => {
        const message = entry({ action: 'contact.retried', targetType: 'contactRequest', targetLabel: 'An Peeters' });

        expect(activityTarget(message, admin)).toEqual({ label: 'An Peeters', link: { to: '/messages' } });
        expect(activityTarget(message, editor)).toEqual({ label: 'An Peeters', link: undefined });
    });

    it('links contact e-mail templates only for those who may manage messages', () => {
        const template = entry({ action: 'contactEmail.updated', targetType: 'contactEmail', targetLabel: 'Melding' });

        expect(activityTarget(template, admin)).toEqual({ label: 'Melding', link: { to: '/messages/templates' } });
        expect(activityTarget(template, editor)).toEqual({ label: 'Melding', link: undefined });
    });

    it('matches the target type ignoring case', () => {
        expect(activityTarget(entry({ targetType: 'Media' }), editor).link).toEqual({ to: '/media' });
    });

    it('shows an unknown target type as plain text', () => {
        expect(activityTarget(entry({ targetType: 'language', targetLabel: 'Français' }), admin)).toEqual({
            label: 'Français',
            link: undefined,
        });
    });

    it('gives a target without a label a placeholder', () => {
        expect(activityTarget(entry({ targetType: 'media', targetLabel: '  ' }), editor).label).toBe(
            ACTIVITY_TEXT.targets.untitled,
        );
    });
});
