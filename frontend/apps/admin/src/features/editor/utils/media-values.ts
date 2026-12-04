import type { ImageValue, LinkTarget, LinkValue, VideoValue } from '../types';

const isObject = (value: unknown): value is Record<string, unknown> =>
    typeof value === 'object' && value !== null && !Array.isArray(value);

/** An image value, or undefined when there is none or it is malformed. */
export const asImageValue = (value: unknown): ImageValue | undefined => {
    if (!isObject(value) || typeof value.mediaId !== 'string') {
        return undefined;
    }

    return { mediaId: value.mediaId, alt: typeof value.alt === 'string' ? value.alt : '' };
};

export const asVideoValue = (value: unknown): VideoValue | undefined =>
    isObject(value) && typeof value.mediaId === 'string' ? { mediaId: value.mediaId } : undefined;

const asTarget = (value: unknown): LinkTarget => {
    if (isObject(value) && value.kind === 'page') {
        return { kind: 'page', pageId: typeof value.pageId === 'string' ? value.pageId : '' };
    }

    const url = isObject(value) && typeof value.url === 'string' ? value.url : '';
    return { kind: 'url', url };
};

export const asLinkValue = (value: unknown): LinkValue | undefined => {
    if (!isObject(value)) {
        return undefined;
    }

    return { label: typeof value.label === 'string' ? value.label : '', target: asTarget(value.target) };
};
