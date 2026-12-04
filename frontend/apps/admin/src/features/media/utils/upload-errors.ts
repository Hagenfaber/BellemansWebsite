import { describeQueryError } from '@/components/feedback';
import { ApiError, HTTP_STATUS } from '@/lib/api/api-error';
import { APP_TEXT } from '@/lib/ui-text';
import { MEDIA_TEXT } from './media-text';

/** No answer at all: the connection dropped, or the BFF was unreachable. */
export const NO_RESPONSE_STATUS = 0;

const PAYLOAD_TOO_LARGE = 413;
const UNSUPPORTED_MEDIA_TYPE = 415;

/** Read when needed rather than at load, so the message follows the current UI language. */
const UPLOAD_STATUS_MESSAGES: Readonly<Record<number, (() => string) | undefined>> = {
    [NO_RESPONSE_STATUS]: () => MEDIA_TEXT.upload.errors.network,
    [HTTP_STATUS.badRequest]: () => MEDIA_TEXT.upload.errors.rejected,
    [HTTP_STATUS.forbidden]: () => APP_TEXT.errors.forbidden,
    [PAYLOAD_TOO_LARGE]: () => MEDIA_TEXT.upload.errors.tooLargeForServer,
    [UNSUPPORTED_MEDIA_TYPE]: () => MEDIA_TEXT.upload.errors.rejected,
};

/** One sentence for a failed upload, shown next to the file. */
export const describeUploadError = (error: unknown): string => {
    const known = error instanceof ApiError ? UPLOAD_STATUS_MESSAGES[error.status] : undefined;
    return known?.() ?? describeQueryError(error, MEDIA_TEXT.upload.errors.failed);
};
