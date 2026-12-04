import { ALT_MAX_LENGTH } from '@/features/content-model/utils';
import type { FieldErrors } from '@/lib/api/problem-details';
import type { FocalPoint, MediaItem, UpdateMediaRequest } from '../types';
import { MEDIA_TEXT } from './media-text';

/** What the detail panel edits: the file name, the focal point and the alt text per language code. */
export type MediaDraft = {
    fileName: string;
    focal: FocalPoint;
    alt: Record<string, string>;
};

export const draftFromMedia = (media: MediaItem): MediaDraft => ({
    fileName: media.fileName,
    focal: { x: media.focalX, y: media.focalY },
    alt: { ...media.alt },
});

/** The alt texts that say something, trimmed, by language code: an emptied text is removed. */
const filledAltTexts = (alt: Record<string, string>): [string, string][] =>
    Object.entries(alt)
        .map(([language, text]): [string, string] => [language, text.trim()])
        .filter(([, text]) => text !== '')
        .sort(([a], [b]) => a.localeCompare(b));

/** The PUT body: one call for the name, the focal point and every alt text. */
export const toUpdateRequest = (draft: MediaDraft): UpdateMediaRequest => ({
    fileName: draft.fileName.trim(),
    focalX: draft.focal.x,
    focalY: draft.focal.y,
    alt: Object.fromEntries(filledAltTexts(draft.alt)),
});

/** Whether saving would change anything, compared as the PUT would send it. */
export const isDraftChanged = (draft: MediaDraft, saved: MediaDraft): boolean =>
    JSON.stringify(toUpdateRequest(draft)) !== JSON.stringify(toUpdateRequest(saved));

/** The field key of an alt text, as the request names it. */
export const altField = (language: string): string => `alt.${language}`;

/** What stops the draft from being saved, per field; empty when it can be saved. */
export const draftErrors = (draft: MediaDraft): FieldErrors => {
    const errors: FieldErrors = {};
    if (draft.fileName.trim() === '') {
        errors.fileName = MEDIA_TEXT.details.fileNameRequired;
    }

    for (const [language, text] of Object.entries(draft.alt)) {
        if (text.trim().length > ALT_MAX_LENGTH) {
            errors[altField(language)] = MEDIA_TEXT.alt.tooLong(ALT_MAX_LENGTH);
        }
    }

    return errors;
};
