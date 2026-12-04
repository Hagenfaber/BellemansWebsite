/**
 * The postMessage protocol between the website's preview (in an iframe) and the admin (CONTRACT-v2):
 * website → admin `ready` and `select`; admin → website `refresh`, `focus` and `language`. Both sides check
 * the other's origin.
 */
export const PREVIEW_MESSAGES = {
    ready: 'brickhouse:preview:ready',
    select: 'brickhouse:preview:select',
    refresh: 'brickhouse:preview:refresh',
    focus: 'brickhouse:preview:focus',
    language: 'brickhouse:preview:language',
} as const;

export const CMS_ATTRIBUTES = {
    section: 'data-cms-section-id',
    sectionType: 'data-cms-section-type',
    field: 'data-cms-field',
    item: 'data-cms-item-id',
    focused: 'data-cms-focused',
} as const;

export type AdminMessage =
    | { type: typeof PREVIEW_MESSAGES.refresh }
    | { type: typeof PREVIEW_MESSAGES.focus; sectionId: string }
    | { type: typeof PREVIEW_MESSAGES.language; language: string };

export type SelectTarget = { sectionId: string; field?: string; itemId?: string };

type IncomingEvent = { origin: string; data: unknown };

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null;

const nonEmptyString = (value: unknown): value is string => typeof value === 'string' && value.length > 0;

const toAdminMessage = (data: Record<string, unknown>): AdminMessage | undefined => {
    if (data.type === PREVIEW_MESSAGES.refresh) {
        return { type: PREVIEW_MESSAGES.refresh };
    }

    if (data.type === PREVIEW_MESSAGES.focus && nonEmptyString(data.sectionId)) {
        return { type: PREVIEW_MESSAGES.focus, sectionId: data.sectionId };
    }

    if (data.type === PREVIEW_MESSAGES.language && nonEmptyString(data.language)) {
        return { type: PREVIEW_MESSAGES.language, language: data.language };
    }

    return undefined;
};

/** A message from the admin, or undefined for other origins and anything that is not part of the protocol. */
export const parseAdminMessage = (event: IncomingEvent, adminOrigin: string): AdminMessage | undefined => {
    if (event.origin !== adminOrigin || !isRecord(event.data)) {
        return undefined;
    }

    return toAdminMessage(event.data);
};

export const readyMessage = (path: string) => ({ type: PREVIEW_MESSAGES.ready, path });

export const selectMessage = (target: SelectTarget) => ({ type: PREVIEW_MESSAGES.select, ...target });

/** The DOM surface `findSelectTarget` needs; an `Element` satisfies it. */
export type CmsElement = {
    closest(selector: string): CmsElement | null;
    getAttribute(name: string): string | null;
};

const attributeOf = (element: CmsElement, attribute: string) =>
    element.closest(`[${attribute}]`)?.getAttribute(attribute) ?? undefined;

/** What a click in the preview points at: the section, and the field and list item inside it when marked. */
export const findSelectTarget = (element: CmsElement): SelectTarget | undefined => {
    const sectionId = attributeOf(element, CMS_ATTRIBUTES.section);
    if (!sectionId) {
        return undefined;
    }

    const field = attributeOf(element, CMS_ATTRIBUTES.field);
    const itemId = attributeOf(element, CMS_ATTRIBUTES.item);
    return { sectionId, ...(field && { field }), ...(itemId && { itemId }) };
};

/** Response headers of the preview page: only the admin may frame it, and it is never indexed or cached. */
export const previewResponseHeaders = (adminOrigin: string): Record<string, string> => ({
    'Content-Security-Policy': `frame-ancestors ${adminOrigin}`,
    'X-Robots-Tag': 'noindex, nofollow',
    'Cache-Control': 'no-store',
});
