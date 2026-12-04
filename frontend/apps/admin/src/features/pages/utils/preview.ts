import type { PreviewDevice } from './builder-search';

/** The viewport widths the preview renders at. */
export const PREVIEW_WIDTHS: Record<PreviewDevice, number> = {
    mobile: 390,
    tablet: 820,
    desktop: 1280,
};

/** The website's preview mode for a draft page: `/preview?token=…&path=/over`. */
export const buildPreviewUrl = (websiteUrl: string, token: string, path: string): string => {
    const url = new URL('/preview', websiteUrl);
    url.searchParams.set('token', token);
    url.searchParams.set('path', path);
    return url.toString();
};

/** How far a device width must shrink to fit the pane; never enlarged. */
export const previewScale = (paneWidth: number, deviceWidth: number): number => {
    if (paneWidth <= 0 || deviceWidth <= 0) {
        return 1;
    }

    return Math.min(1, paneWidth / deviceWidth);
};

/** A token is renewed this long before it expires, so the preview never shows a 401. */
export const TOKEN_RENEW_MARGIN_MS = 2 * 60_000;

/** Milliseconds until the token should be renewed (at least one second). */
export const tokenRenewDelay = (expiresAt: string, now: number): number =>
    Math.max(1000, new Date(expiresAt).getTime() - now - TOKEN_RENEW_MARGIN_MS);
