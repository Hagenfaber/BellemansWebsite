import type { ResolvedImage } from '@/lib/api/types';

/**
 * Narrowing for the free-form `values` of resolved sections and globals. The API resolves every field for one
 * language; these readers turn the JSON into typed values and fall back to an empty value instead of throwing,
 * so a half-filled draft still renders.
 */
export type Values = Readonly<Record<string, unknown>>;

export type ResolvedVideo = { mediaId: string; url: string; contentType: string };

export type ResolvedLink = { label: string; href: string; external: boolean };

export type ResolvedItem = { id: string; values: Values };

const DEFAULT_FOCAL_POINT = 0.5;
const EMPTY_VALUES: Values = {};

export const isRecord = (value: unknown): value is Record<string, unknown> =>
    typeof value === 'object' && value !== null && !Array.isArray(value);

const asString = (value: unknown): string => (typeof value === 'string' ? value : '');

const asNumber = (value: unknown, fallback = 0): number =>
    typeof value === 'number' && Number.isFinite(value) ? value : fallback;

export const asValues = (value: unknown): Values => (isRecord(value) ? value : EMPTY_VALUES);

export const readText = (values: Values, name: string): string => asString(values[name]);

export const readNumber = (values: Values, name: string): number | undefined => {
    const value = values[name];
    return typeof value === 'number' && Number.isFinite(value) ? value : undefined;
};

export const readBoolean = (values: Values, name: string, fallback = false): boolean => {
    const value = values[name];
    return typeof value === 'boolean' ? value : fallback;
};

/** A `select`/`icon` value when it is one of the known options, else the fallback. */
export const readOption = <T extends string>(values: Values, name: string, options: readonly T[], fallback: T): T =>
    options.find((option) => option === values[name]) ?? fallback;

export const toImage = (value: unknown): ResolvedImage | undefined => {
    if (!isRecord(value) || typeof value.url !== 'string' || typeof value.mediaId !== 'string') {
        return undefined;
    }

    return {
        mediaId: value.mediaId,
        url: value.url,
        srcset: asString(value.srcset),
        width: asNumber(value.width),
        height: asNumber(value.height),
        alt: asString(value.alt),
        focalX: asNumber(value.focalX, DEFAULT_FOCAL_POINT),
        focalY: asNumber(value.focalY, DEFAULT_FOCAL_POINT),
    };
};

export const readImage = (values: Values, name: string): ResolvedImage | undefined => toImage(values[name]);

export const readVideo = (values: Values, name: string): ResolvedVideo | undefined => {
    const value = values[name];
    if (!isRecord(value) || typeof value.url !== 'string' || typeof value.mediaId !== 'string') {
        return undefined;
    }

    return { mediaId: value.mediaId, url: value.url, contentType: asString(value.contentType) || 'video/mp4' };
};

export const readLink = (values: Values, name: string): ResolvedLink | undefined => {
    const value = values[name];
    if (!isRecord(value) || typeof value.href !== 'string' || !value.href || !asString(value.label)) {
        return undefined;
    }

    return { label: asString(value.label), href: value.href, external: value.external === true };
};

export const readList = (values: Values, name: string): ResolvedItem[] => {
    const value = values[name];
    if (!Array.isArray(value)) {
        return [];
    }

    return value
        .filter((item): item is Record<string, unknown> => isRecord(item) && typeof item.id === 'string')
        .map((item) => ({ id: String(item.id), values: asValues(item.values) }));
};
