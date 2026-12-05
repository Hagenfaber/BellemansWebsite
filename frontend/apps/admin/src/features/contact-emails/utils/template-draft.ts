import type { ContactEmailTemplate, ContactEmailTemplates, TemplateDraft } from '../types';

/** Unsaved edits per template, by {@link templateKey}; a template without an entry shows what is saved. */
export type TemplateDrafts = Readonly<Record<string, TemplateDraft>>;

/** `notification`, or `autoReply:nl` for one language's automatic reply. */
export const templateKey = (template: Pick<ContactEmailTemplate, 'kind' | 'languageCode'>): string =>
    template.kind === 'notification' ? 'notification' : `autoReply:${template.languageCode ?? ''}`;

export const toDraft = ({ enabled, subject, html }: TemplateDraft): TemplateDraft => ({ enabled, subject, html });

const sameDraft = (a: TemplateDraft, b: TemplateDraft): boolean =>
    a.enabled === b.enabled && a.subject === b.subject && a.html === b.html;

/** Whether the draft differs from what is saved. */
export const isDraftChanged = (draft: TemplateDraft, saved: ContactEmailTemplate): boolean =>
    !sameDraft(draft, toDraft(saved));

const withoutKey = (drafts: TemplateDrafts, key: string): TemplateDrafts => {
    const next = { ...drafts };
    delete next[key];
    return next;
};

/** What the editor shows for a template: its unsaved draft, or else the saved template. */
export const draftOf = (drafts: TemplateDrafts, template: ContactEmailTemplate): TemplateDraft =>
    drafts[templateKey(template)] ?? toDraft(template);

/** Applies an edit; an edit that brings the template back to what is saved leaves no draft behind. */
export const applyDraftChange = (
    drafts: TemplateDrafts,
    template: ContactEmailTemplate,
    change: Partial<TemplateDraft>,
): TemplateDrafts => {
    const key = templateKey(template);
    const next = { ...draftOf(drafts, template), ...change };
    return isDraftChanged(next, template) ? { ...drafts, [key]: next } : withoutKey(drafts, key);
};

/**
 * Drops the draft of a just-saved template, unless it was edited again while the save ran: then the
 * newer edits stay as the draft.
 */
export const settleDraft = (drafts: TemplateDrafts, saved: ContactEmailTemplate): TemplateDrafts => {
    const key = templateKey(saved);
    const draft = drafts[key];
    return draft && isDraftChanged(draft, saved) ? drafts : withoutKey(drafts, key);
};

/** Forgets a template's draft, e.g. after restoring the default. */
export const discardDraft = (drafts: TemplateDrafts, template: ContactEmailTemplate): TemplateDrafts =>
    withoutKey(drafts, templateKey(template));

/** Every template, the notification first and then the auto-replies in language order. */
export const allTemplates = (templates: ContactEmailTemplates): ContactEmailTemplate[] => [
    templates.notification,
    ...templates.autoReplies,
];

/** The templates with unsaved edits. */
export const changedTemplates = (templates: ContactEmailTemplates, drafts: TemplateDrafts): ContactEmailTemplate[] =>
    allTemplates(templates).filter((template) => isDraftChanged(draftOf(drafts, template), template));

/** The templates with one of them replaced by what the API saved. */
export const replaceTemplate = (
    templates: ContactEmailTemplates,
    saved: ContactEmailTemplate,
): ContactEmailTemplates => {
    if (saved.kind === 'notification') {
        return { ...templates, notification: saved };
    }

    const key = templateKey(saved);
    return {
        ...templates,
        autoReplies: templates.autoReplies.map((template) => (templateKey(template) === key ? saved : template)),
    };
};

/**
 * A test mail sends the saved template, so it needs a saved subject and html (or the built-in
 * notification). A saved auto-reply that is switched off can still be tested.
 */
export const canSendTest = (template: ContactEmailTemplate): boolean =>
    template.isDefault || (template.subject.trim() !== '' && template.html.trim() !== '');
