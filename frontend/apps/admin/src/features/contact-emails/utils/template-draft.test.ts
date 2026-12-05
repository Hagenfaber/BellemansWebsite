import { describe, expect, it } from 'vitest';
import type { ContactEmailTemplate, ContactEmailTemplates } from '../types';
import {
    applyDraftChange,
    canSendTest,
    changedTemplates,
    discardDraft,
    draftOf,
    isDraftChanged,
    replaceTemplate,
    settleDraft,
    templateKey,
} from './template-draft';

const notification = (overrides: Partial<ContactEmailTemplate> = {}): ContactEmailTemplate => ({
    kind: 'notification',
    languageCode: null,
    enabled: true,
    subject: 'Nieuw contactbericht van {{name}}',
    html: '<p>{{message}}</p>',
    isDefault: true,
    updatedAt: null,
    updatedBy: null,
    ...overrides,
});

const autoReply = (languageCode: string, overrides: Partial<ContactEmailTemplate> = {}): ContactEmailTemplate => ({
    kind: 'autoReply',
    languageCode,
    enabled: false,
    subject: '',
    html: '',
    isDefault: false,
    updatedAt: null,
    updatedBy: null,
    ...overrides,
});

const templates = (): ContactEmailTemplates => ({
    placeholders: ['name', 'email'],
    notification: notification(),
    autoReplies: [autoReply('nl'), autoReply('en')],
});

describe('templateKey', () => {
    it('keys the notification by kind and an auto-reply by its language', () => {
        expect(templateKey(notification())).toBe('notification');
        expect(templateKey(autoReply('nl'))).toBe('autoReply:nl');
    });
});

describe('applyDraftChange', () => {
    it('keeps an edit as a draft of that template only', () => {
        const nl = autoReply('nl');
        const drafts = applyDraftChange({}, nl, { subject: 'Bedankt, {{name}}' });

        expect(draftOf(drafts, nl)).toEqual({ enabled: false, subject: 'Bedankt, {{name}}', html: '' });
        expect(draftOf(drafts, autoReply('en'))).toEqual({ enabled: false, subject: '', html: '' });
    });

    it('builds on the earlier edits of the same template', () => {
        const nl = autoReply('nl');
        const drafts = applyDraftChange(applyDraftChange({}, nl, { enabled: true }), nl, { html: '<p>Hoi</p>' });

        expect(draftOf(drafts, nl)).toEqual({ enabled: true, subject: '', html: '<p>Hoi</p>' });
    });

    it('drops the draft once the edits are undone by hand', () => {
        const nl = autoReply('nl');
        const drafts = applyDraftChange(applyDraftChange({}, nl, { enabled: true }), nl, { enabled: false });

        expect(drafts).toEqual({});
        expect(isDraftChanged(draftOf(drafts, nl), nl)).toBe(false);
    });
});

describe('changedTemplates', () => {
    it('lists the templates with unsaved edits, notification first', () => {
        const all = templates();
        let drafts = applyDraftChange({}, all.autoReplies[1] as ContactEmailTemplate, { enabled: true });
        drafts = applyDraftChange(drafts, all.notification, { subject: 'Bericht van {{name}}' });

        expect(changedTemplates(all, drafts).map(templateKey)).toEqual(['notification', 'autoReply:en']);
        expect(changedTemplates(all, {})).toEqual([]);
    });
});

describe('settleDraft', () => {
    it('drops the draft of a template saved as drafted', () => {
        const nl = autoReply('nl');
        const drafts = applyDraftChange({}, nl, { subject: 'Bedankt' });
        const saved = autoReply('nl', { subject: 'Bedankt', updatedAt: '2026-12-05T10:00:00Z' });

        expect(settleDraft(drafts, saved)).toEqual({});
    });

    it('keeps edits made while the save was running', () => {
        const nl = autoReply('nl');
        const drafts = applyDraftChange({}, nl, { subject: 'Bedankt voor je bericht' });
        const saved = autoReply('nl', { subject: 'Bedankt', updatedAt: '2026-12-05T10:00:00Z' });

        expect(draftOf(settleDraft(drafts, saved), saved).subject).toBe('Bedankt voor je bericht');
    });
});

describe('discardDraft', () => {
    it('forgets the edits of one template', () => {
        const all = templates();
        const drafts = applyDraftChange({}, all.notification, { html: '<p>Nieuw</p>' });

        expect(discardDraft(drafts, all.notification)).toEqual({});
    });
});

describe('replaceTemplate', () => {
    it('replaces the notification', () => {
        const saved = notification({ isDefault: false, subject: 'Eigen onderwerp' });
        expect(replaceTemplate(templates(), saved).notification).toBe(saved);
    });

    it('replaces only the auto-reply of the saved language', () => {
        const all = templates();
        const saved = autoReply('en', { enabled: true, subject: 'Thanks' });
        const next = replaceTemplate(all, saved);

        expect(next.autoReplies).toEqual([all.autoReplies[0], saved]);
        expect(all.autoReplies[1]).not.toBe(saved);
    });
});

describe('canSendTest', () => {
    it('allows a test of the built-in notification or a saved template, even a disabled auto-reply', () => {
        expect(canSendTest(notification())).toBe(true);
        expect(canSendTest(autoReply('nl', { enabled: false, subject: 'Bedankt', html: '<p>Hoi</p>' }))).toBe(true);
    });

    it('refuses a test of an auto-reply without a saved subject and html', () => {
        expect(canSendTest(autoReply('nl'))).toBe(false);
        expect(canSendTest(autoReply('nl', { subject: 'Bedankt', updatedAt: '2026-12-05T10:00:00Z' }))).toBe(false);
    });
});
