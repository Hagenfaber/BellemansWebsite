import { useCallback, useRef, useState } from 'react';
import { type FieldErrors, isValidationError, toFieldErrors } from '@/lib/api/problem-details';
import { useSaveContactEmailTemplateMutation } from '../api/use-save-contact-email-template-mutation';
import type { ContactEmailTemplate, ContactEmailTemplates, TemplateDraft } from '../types';
import { CONTACT_EMAIL_VALIDATION_MESSAGES } from '../utils/contact-emails-text';
import {
    applyDraftChange,
    changedTemplates,
    discardDraft,
    draftOf,
    isDraftChanged,
    settleDraft,
    type TemplateDrafts,
    templateKey,
} from '../utils/template-draft';

export type ContactEmailDrafts = {
    /** What the editor shows: the unsaved draft, or the saved template. */
    draftOf: (template: ContactEmailTemplate) => TemplateDraft;
    change: (template: ContactEmailTemplate, change: Partial<TemplateDraft>) => void;
    isChanged: (template: ContactEmailTemplate) => boolean;
    /** The last save's validation errors, per field; any edit clears them. */
    errorsOf: (template: ContactEmailTemplate) => FieldErrors;
    isSaving: (template: ContactEmailTemplate) => boolean;
    /** Saves the template's draft; false when the API refused it (the errors are then on the fields). */
    save: (template: ContactEmailTemplate) => Promise<boolean>;
    discard: (template: ContactEmailTemplate) => void;
    hasPendingChanges: boolean;
    /** Saves every changed template, for the leave guard; true when all of them were saved. Stable. */
    flush: () => Promise<boolean>;
};

const NO_ERRORS: FieldErrors = {};

/**
 * The unsaved edits of every template on the page, kept per template so switching the auto-reply's
 * language loses nothing, with each template's save state and server validation errors.
 */
export const useContactEmailDrafts = (templates: ContactEmailTemplates): ContactEmailDrafts => {
    const [drafts, setDrafts] = useState<TemplateDrafts>({});
    const [errors, setErrors] = useState<Readonly<Record<string, FieldErrors>>>({});
    const [saving, setSaving] = useState<ReadonlySet<string>>(new Set());
    const mutation = useSaveContactEmailTemplateMutation();

    const markSaving = (key: string, on: boolean) =>
        setSaving((current) => {
            const next = new Set(current);
            if (on) {
                next.add(key);
            } else {
                next.delete(key);
            }
            return next;
        });

    const setErrorsOf = (key: string, fieldErrors: FieldErrors) =>
        setErrors((current) => ({ ...current, [key]: fieldErrors }));

    const save = async (template: ContactEmailTemplate): Promise<boolean> => {
        const key = templateKey(template);
        markSaving(key, true);
        setErrorsOf(key, NO_ERRORS);
        try {
            const saved = await mutation.mutateAsync({ template, draft: draftOf(drafts, template) });
            setDrafts((current) => settleDraft(current, saved));
            return true;
        } catch (error) {
            if (isValidationError(error)) {
                setErrorsOf(key, toFieldErrors(error, CONTACT_EMAIL_VALIDATION_MESSAGES));
            }
            return false;
        } finally {
            markSaving(key, false);
        }
    };

    const changed = changedTemplates(templates, drafts);
    const saveAll = async (): Promise<boolean> => {
        let allSaved = true;
        for (const template of changed) {
            allSaved = (await save(template)) && allSaved;
        }
        return allSaved;
    };
    const saveAllRef = useRef(saveAll);
    saveAllRef.current = saveAll;
    const flush = useCallback(() => saveAllRef.current(), []);

    return {
        draftOf: (template) => draftOf(drafts, template),
        change: (template, change) => {
            setDrafts((current) => applyDraftChange(current, template, change));
            setErrorsOf(templateKey(template), NO_ERRORS);
        },
        isChanged: (template) => isDraftChanged(draftOf(drafts, template), template),
        errorsOf: (template) => errors[templateKey(template)] ?? NO_ERRORS,
        isSaving: (template) => saving.has(templateKey(template)),
        save,
        discard: (template) => setDrafts((current) => discardDraft(current, template)),
        hasPendingChanges: changed.length > 0,
        flush,
    };
};
