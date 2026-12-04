import { useState } from 'react';
import type { FieldErrors } from '@/lib/api/problem-details';
import { useUpdateMediaMutation } from '../api/use-update-media-mutation';
import type { FocalPoint, MediaItem } from '../types';
import { draftErrors, draftFromMedia, isDraftChanged, type MediaDraft, toUpdateRequest } from '../utils/media-draft';

type UseMediaEditorReturn = {
    draft: MediaDraft;
    /** What stops the draft from being saved, per field (`fileName`, `alt.<code>`). */
    errors: FieldErrors;
    /** The draft differs from what was last saved. */
    changed: boolean;
    canSave: boolean;
    isSaving: boolean;
    setFileName: (fileName: string) => void;
    setFocal: (focal: FocalPoint) => void;
    setAlt: (language: string, text: string) => void;
    reset: () => void;
    save: () => void;
};

/**
 * The detail panel's edits of one media item: name, focal point and alt texts, saved together in one
 * PUT. Tracks what changed since the last save; a failed save keeps the edits for another try (the
 * query client toasts the failure).
 */
export const useMediaEditor = (media: MediaItem): UseMediaEditorReturn => {
    const [saved, setSaved] = useState(() => draftFromMedia(media));
    const [draft, setDraft] = useState(saved);
    const mutation = useUpdateMediaMutation();
    const errors = draftErrors(draft);
    const changed = isDraftChanged(draft, saved);
    const canSave = changed && Object.keys(errors).length === 0 && !mutation.isPending;

    const save = () => {
        if (!canSave) {
            return;
        }

        const submitted = draft;
        mutation.mutate(
            { id: media.id, ...toUpdateRequest(submitted) },
            {
                onSuccess: (updated) => {
                    const next = draftFromMedia(updated);
                    setSaved(next);
                    setDraft((current) => (current === submitted ? next : current));
                },
            },
        );
    };

    return {
        draft,
        errors,
        changed,
        canSave,
        isSaving: mutation.isPending,
        setFileName: (fileName) => setDraft((current) => ({ ...current, fileName })),
        setFocal: (focal) => setDraft((current) => ({ ...current, focal })),
        setAlt: (language, text) => setDraft((current) => ({ ...current, alt: { ...current.alt, [language]: text } })),
        reset: () => setDraft(saved),
        save,
    };
};
