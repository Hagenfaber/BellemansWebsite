import type { MediaKind } from '../types';

/** The Admin API counts a megabyte as 1024 × 1024 bytes (`MediaFileType.MaxImageBytes`). */
const BYTES_PER_MEGABYTE = 1024 * 1024;

/** The largest upload per kind, in megabytes, as the Admin API enforces it. */
export const MAX_UPLOAD_MEGABYTES: Record<MediaKind, number> = {
    image: 20,
    video: 100,
};

export const maxUploadBytes = (kind: MediaKind): number => MAX_UPLOAD_MEGABYTES[kind] * BYTES_PER_MEGABYTE;

/** The content types the media library accepts, and the kind each one becomes. */
export const ACCEPTED_CONTENT_TYPES: Record<string, MediaKind> = {
    'image/jpeg': 'image',
    'image/png': 'image',
    'image/webp': 'image',
    'video/mp4': 'video',
    'video/webm': 'video',
};

/** A browser that does not know the type sends an empty one; the extension then decides. */
export const ACCEPTED_EXTENSIONS: Record<string, MediaKind> = {
    jpg: 'image',
    jpeg: 'image',
    png: 'image',
    webp: 'image',
    mp4: 'video',
    webm: 'video',
};

/** The file input's `accept`: every accepted type and extension, of one kind or of both. */
export const acceptAttribute = (kind?: MediaKind): string => {
    const ofKind = (table: Record<string, MediaKind>) =>
        Object.entries(table)
            .filter(([, candidate]) => kind === undefined || candidate === kind)
            .map(([key]) => key);
    const extensions = ofKind(ACCEPTED_EXTENSIONS).map((extension) => `.${extension}`);
    return [...ofKind(ACCEPTED_CONTENT_TYPES), ...extensions].join(',');
};
