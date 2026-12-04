import type { MediaKind } from '../types';
import { ACCEPTED_CONTENT_TYPES, ACCEPTED_EXTENSIONS, maxUploadBytes } from './media-rules';
import { MEDIA_TEXT } from './media-text';

type UploadCandidate = Pick<File, 'name' | 'size' | 'type'>;

const extensionOf = (fileName: string): string => {
    const dot = fileName.lastIndexOf('.');
    return dot < 0 ? '' : fileName.slice(dot + 1).toLowerCase();
};

/**
 * The kind a file would become: by its content type, or by its extension when the browser does not
 * know the type. A type the library does not accept is never rescued by a familiar extension.
 */
export const uploadKind = (file: UploadCandidate): MediaKind | undefined => {
    if (file.type !== '') {
        return ACCEPTED_CONTENT_TYPES[file.type];
    }

    return ACCEPTED_EXTENSIONS[extensionOf(file.name)];
};

/**
 * Why a file cannot be uploaded, in the UI language, or null when it can: JPEG, PNG and WebP up to 20 MB,
 * MP4 and WebM up to 100 MB, and only `allowedKind` when the caller asks for one kind.
 */
export const validateUpload = (file: UploadCandidate, allowedKind?: MediaKind): string | null => {
    const text = MEDIA_TEXT.upload.errors;
    const kind = uploadKind(file);
    if (!kind) {
        return text.unsupported(file.name);
    }

    if (allowedKind && kind !== allowedKind) {
        return text.wrongKind[allowedKind](file.name);
    }

    if (file.size <= 0) {
        return text.empty(file.name);
    }

    if (file.size > maxUploadBytes(kind)) {
        return text.tooLarge[kind](file.name);
    }

    return null;
};
