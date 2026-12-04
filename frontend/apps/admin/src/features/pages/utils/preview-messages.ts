/** The postMessage protocol with the website's preview mode (CONTRACT-v2 "Website v2"). */
export const PREVIEW_MESSAGE = {
    ready: 'brickhouse:preview:ready',
    select: 'brickhouse:preview:select',
    refresh: 'brickhouse:preview:refresh',
    focus: 'brickhouse:preview:focus',
    language: 'brickhouse:preview:language',
} as const;

/** What the preview tells the admin. */
export type IncomingPreviewMessage =
    | { type: typeof PREVIEW_MESSAGE.ready; path: string }
    | { type: typeof PREVIEW_MESSAGE.select; sectionId: string; field?: string; itemId?: string };

/** What the admin tells the preview. */
export type OutgoingPreviewMessage =
    | { type: typeof PREVIEW_MESSAGE.refresh }
    | { type: typeof PREVIEW_MESSAGE.focus; sectionId: string }
    | { type: typeof PREVIEW_MESSAGE.language; language: string };

type MessageLike = { origin: string; source: unknown; data: unknown };

const isObject = (value: unknown): value is Record<string, unknown> =>
    typeof value === 'object' && value !== null && !Array.isArray(value);

const optionalString = (value: unknown): string | undefined => (typeof value === 'string' && value ? value : undefined);

const parseData = (data: Record<string, unknown>): IncomingPreviewMessage | undefined => {
    if (data.type === PREVIEW_MESSAGE.ready && typeof data.path === 'string') {
        return { type: PREVIEW_MESSAGE.ready, path: data.path };
    }

    if (data.type === PREVIEW_MESSAGE.select && typeof data.sectionId === 'string' && data.sectionId) {
        return {
            type: PREVIEW_MESSAGE.select,
            sectionId: data.sectionId,
            field: optionalString(data.field),
            itemId: optionalString(data.itemId),
        };
    }

    return undefined;
};

/**
 * Accepts a message only from the website's origin and from the preview frame itself; anything else
 * (another tab, a browser extension, a malformed payload) is ignored.
 */
export const parsePreviewMessage = (
    event: MessageLike,
    expected: { origin: string; source: unknown },
): IncomingPreviewMessage | undefined => {
    if (event.origin !== expected.origin || event.source !== expected.source || expected.source == null) {
        return undefined;
    }

    return isObject(event.data) ? parseData(event.data) : undefined;
};

/** The origin messages are sent to and accepted from: the website's, never `*`. */
export const websiteOrigin = (websiteUrl: string): string => new URL(websiteUrl).origin;
