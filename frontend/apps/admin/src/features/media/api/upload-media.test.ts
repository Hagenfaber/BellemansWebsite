import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError, UnauthorizedError } from '@/lib/api/api-error';
import { CSRF_HEADER, CSRF_HEADER_VALUE } from '@/lib/api/csrf-middleware';
import { buildLoginHref } from '@/lib/auth/bff-endpoints';
import { fixtureMedia } from '../utils/fixture-media';
import { MEDIA_TEXT } from '../utils/media-text';
import { describeUploadError } from '../utils/upload-errors';
import { isUploadAborted, MEDIA_UPLOAD_PATH, uploadMedia } from './upload-media';

type ProgressInit = { loaded: number; total: number; lengthComputable: boolean };

/** Just enough of XMLHttpRequest to drive an upload by hand. */
class FakeXhr {
    static instances: FakeXhr[] = [];

    method = '';
    url = '';
    headers: Record<string, string> = {};
    body: unknown;
    status = 0;
    responseText = '';
    aborted = false;
    upload: { onprogress: ((event: ProgressInit) => void) | null } = { onprogress: null };
    onload: (() => void) | null = null;
    onerror: (() => void) | null = null;
    onabort: (() => void) | null = null;
    onloadend: (() => void) | null = null;

    constructor() {
        FakeXhr.instances.push(this);
    }

    open(method: string, url: string) {
        this.method = method;
        this.url = url;
    }

    setRequestHeader(name: string, value: string) {
        this.headers[name] = value;
    }

    send(body: unknown) {
        this.body = body;
    }

    abort() {
        this.aborted = true;
        this.onabort?.();
        this.onloadend?.();
    }

    progress(loaded: number, total: number, lengthComputable = true) {
        this.upload.onprogress?.({ loaded, total, lengthComputable });
    }

    respond(status: number, body?: unknown) {
        this.status = status;
        this.responseText = body === undefined ? '' : JSON.stringify(body);
        this.onload?.();
        this.onloadend?.();
    }

    dropConnection() {
        this.onerror?.();
        this.onloadend?.();
    }
}

const lastRequest = (): FakeXhr => {
    const request = FakeXhr.instances.at(-1);
    if (!request) {
        throw new Error('No upload was sent');
    }

    return request;
};

const photo = () => new File(['jpeg bytes'], 'fietsers.jpg', { type: 'image/jpeg' });

const memoryStorage = () => {
    const values = new Map<string, string>();
    return {
        getItem: (key: string) => values.get(key) ?? null,
        setItem: (key: string, value: string) => void values.set(key, value),
        removeItem: (key: string) => void values.delete(key),
    };
};

beforeEach(() => {
    FakeXhr.instances = [];
    vi.stubGlobal('XMLHttpRequest', FakeXhr);
});

afterEach(() => {
    vi.unstubAllGlobals();
});

describe('uploadMedia request', () => {
    it('POSTs the file as multipart field `file` to the BFF, with the CSRF header', () => {
        void uploadMedia(photo());
        const request = lastRequest();

        expect(request.method).toBe('POST');
        expect(request.url).toBe(MEDIA_UPLOAD_PATH);
        expect(request.headers[CSRF_HEADER]).toBe(CSRF_HEADER_VALUE);
        expect(request.headers['Content-Type']).toBeUndefined();
        const form = request.body as FormData;
        expect(form).toBeInstanceOf(FormData);
        expect((form.get('file') as File).name).toBe('fietsers.jpg');
    });

    it('sends each filled alt text as alt.<language>, trimmed', () => {
        void uploadMedia(photo(), { alt: { nl: ' Twee fietsers ', en: 'Two cyclists', fr: '  ' } });
        const form = lastRequest().body as FormData;

        expect(form.get('alt.nl')).toBe('Twee fietsers');
        expect(form.get('alt.en')).toBe('Two cyclists');
        expect(form.has('alt.fr')).toBe(false);
    });
});

describe('uploadMedia outcome', () => {
    it('reports progress as a fraction and resolves with the new media item', async () => {
        const onProgress = vi.fn();
        const upload = uploadMedia(photo(), { onProgress });
        const request = lastRequest();

        request.progress(250, 1000);
        request.progress(1000, 1000);
        request.progress(10, 0, false);
        request.respond(201, fixtureMedia());

        await expect(upload).resolves.toEqual(fixtureMedia());
        expect(onProgress.mock.calls).toEqual([[0.25], [1]]);
    });

    it('rejects a refusal as an ApiError with the parsed problem', async () => {
        const upload = uploadMedia(photo());
        lastRequest().respond(400, { title: 'Validation failed', detail: 'Unsupported file.' });

        const error = await upload.catch((failure: unknown) => failure);
        expect(error).toBeInstanceOf(ApiError);
        expect(error).toMatchObject({ status: 400, problem: { detail: 'Unsupported file.' } });
        expect(describeUploadError(error)).toBe(MEDIA_TEXT.upload.errors.rejected);
    });

    it('rejects an answer that is not JSON as an ApiError without a problem', async () => {
        const upload = uploadMedia(photo());
        const request = lastRequest();
        request.status = 502;
        request.responseText = '<html>Bad gateway</html>';
        request.onload?.();

        await expect(upload).rejects.toMatchObject({ status: 502, problem: undefined });
    });

    it('rejects a dropped connection as an ApiError with status 0', async () => {
        const upload = uploadMedia(photo());
        lastRequest().dropConnection();

        const error = await upload.catch((failure: unknown) => failure);
        expect(error).toMatchObject({ status: 0 });
        expect(describeUploadError(error)).toBe(MEDIA_TEXT.upload.errors.network);
    });

    it('on a 401 sends the browser to the login, back to this page, and rejects with UnauthorizedError', async () => {
        const assign = vi.fn();
        vi.stubGlobal('window', {
            location: { pathname: '/media', search: '?kind=image', hash: '', assign },
            sessionStorage: memoryStorage(),
        });
        const upload = uploadMedia(photo());
        lastRequest().respond(401);

        await expect(upload).rejects.toBeInstanceOf(UnauthorizedError);
        expect(assign).toHaveBeenCalledWith(buildLoginHref('/media?kind=image'));
    });
});

describe('uploadMedia cancellation', () => {
    it('aborts the request when the signal fires, and rejects with an AbortError', async () => {
        const controller = new AbortController();
        const upload = uploadMedia(photo(), { signal: controller.signal });

        controller.abort();

        const error = await upload.catch((failure: unknown) => failure);
        expect(lastRequest().aborted).toBe(true);
        expect(isUploadAborted(error)).toBe(true);
    });

    it('sends nothing when the signal has already fired', async () => {
        const controller = new AbortController();
        controller.abort();

        await expect(uploadMedia(photo(), { signal: controller.signal })).rejects.toSatisfy(isUploadAborted);
        expect(FakeXhr.instances).toHaveLength(0);
    });
});

describe('describeUploadError', () => {
    it('words the failures an upload runs into', () => {
        expect(describeUploadError(new ApiError(413, undefined))).toBe(MEDIA_TEXT.upload.errors.tooLargeForServer);
        expect(describeUploadError(new ApiError(403, undefined))).toBe('Je hebt geen rechten voor deze actie.');
        expect(describeUploadError(new UnauthorizedError())).toBe('Je sessie is verlopen. Je wordt opnieuw aangemeld.');
        expect(describeUploadError(new ApiError(500, undefined))).toBe(MEDIA_TEXT.upload.errors.failed);
        expect(describeUploadError(new Error('boom'))).toBe(MEDIA_TEXT.upload.errors.failed);
    });
});
