import { ApiError, HTTP_STATUS, UnauthorizedError } from '@/lib/api/api-error';
import { CSRF_HEADER, CSRF_HEADER_VALUE } from '@/lib/api/csrf-middleware';
import { currentReturnUrl, redirectToLogin } from '@/lib/auth/login-redirect';
import type { MediaItem } from '../types';
import { NO_RESPONSE_STATUS } from '../utils/upload-errors';

/** Same origin, like every other call: the BFF forwards it to the Admin API. */
export const MEDIA_UPLOAD_PATH = '/api/media';

export type UploadMediaOptions = {
    /** Alt text per language code, sent as `alt.<code>`; blank texts are left out. */
    alt?: Record<string, string>;
    /** The share of the file sent so far, from 0 to 1. */
    onProgress?: (fraction: number) => void;
    signal?: AbortSignal;
};

const abortError = (): DOMException => new DOMException('The upload was cancelled.', 'AbortError');

/** Whether an upload failed because its signal cancelled it, which is no failure to report. */
export const isUploadAborted = (error: unknown): boolean =>
    error instanceof DOMException && error.name === 'AbortError';

/** The multipart body: the file as `file`, and each alt text that says something as `alt.<code>`. */
export const buildUploadForm = (file: File, alt: Record<string, string> = {}): FormData => {
    const form = new FormData();
    form.append('file', file, file.name);
    for (const [language, text] of Object.entries(alt)) {
        if (text.trim() !== '') {
            form.append(`alt.${language}`, text.trim());
        }
    }

    return form;
};

const parseBody = (text: string): unknown => {
    try {
        return text === '' ? undefined : JSON.parse(text);
    } catch {
        return undefined;
    }
};

const isSuccess = (status: number): boolean => status >= 200 && status < 300;

/** The answer, as the API client would give it: the new item, or the failure it throws. */
const readResponse = (request: XMLHttpRequest): MediaItem => {
    if (request.status === HTTP_STATUS.unauthorized) {
        redirectToLogin(currentReturnUrl());
        throw new UnauthorizedError();
    }

    const body = parseBody(request.responseText);
    if (!isSuccess(request.status)) {
        throw new ApiError(request.status, body);
    }

    return body as MediaItem;
};

/**
 * Uploads one image or video. XMLHttpRequest rather than fetch, because only XHR reports upload
 * progress. Same rules as the API client: the CSRF header on the request, a 401 sends the browser to
 * the login and fails with {@link UnauthorizedError}, any other failure is an {@link ApiError} (status 0
 * when no answer came). Aborting the signal cancels the upload and rejects with an `AbortError`.
 */
export const uploadMedia = (file: File, { alt, onProgress, signal }: UploadMediaOptions = {}): Promise<MediaItem> =>
    new Promise((resolve, reject) => {
        if (signal?.aborted) {
            reject(abortError());
            return;
        }

        const request = new XMLHttpRequest();
        const abort = () => request.abort();
        request.open('POST', MEDIA_UPLOAD_PATH);
        request.setRequestHeader(CSRF_HEADER, CSRF_HEADER_VALUE);
        request.setRequestHeader('Accept', 'application/json');
        request.upload.onprogress = (event) => {
            if (event.lengthComputable && event.total > 0) {
                onProgress?.(event.loaded / event.total);
            }
        };
        request.onload = () => {
            try {
                resolve(readResponse(request));
            } catch (error) {
                reject(error);
            }
        };
        request.onerror = () => reject(new ApiError(NO_RESPONSE_STATUS, undefined));
        request.onabort = () => reject(abortError());
        request.onloadend = () => signal?.removeEventListener('abort', abort);
        signal?.addEventListener('abort', abort, { once: true });
        request.send(buildUploadForm(file, alt));
    });
