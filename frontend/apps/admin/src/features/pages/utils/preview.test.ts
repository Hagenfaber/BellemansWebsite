import { describe, expect, it } from 'vitest';
import { buildPreviewUrl, PREVIEW_WIDTHS, previewScale, TOKEN_RENEW_MARGIN_MS, tokenRenewDelay } from './preview';
import { PREVIEW_MESSAGE, parsePreviewMessage, websiteOrigin } from './preview-messages';

describe('preview URL and sizing', () => {
    it('points at the website preview mode with an encoded token and path', () => {
        expect(buildPreviewUrl('http://localhost:3000', 'a.b+c=', '/en/over')).toBe(
            'http://localhost:3000/preview?token=a.b%2Bc%3D&path=%2Fen%2Fover',
        );
    });

    it('shrinks a wide device to the pane but never enlarges', () => {
        expect(previewScale(640, PREVIEW_WIDTHS.desktop)).toBe(0.5);
        expect(previewScale(900, PREVIEW_WIDTHS.mobile)).toBe(1);
        expect(previewScale(0, PREVIEW_WIDTHS.desktop)).toBe(1);
    });

    it('renews the token two minutes before it expires, at least after a second', () => {
        const now = Date.parse('2026-12-04T20:00:00Z');

        expect(tokenRenewDelay('2026-12-04T20:30:00Z', now)).toBe(30 * 60_000 - TOKEN_RENEW_MARGIN_MS);
        expect(tokenRenewDelay('2026-12-04T20:00:30Z', now)).toBe(1000);
    });
});

describe('parsePreviewMessage', () => {
    const frame = { name: 'preview-window' };
    const expected = { origin: websiteOrigin('http://localhost:3000/'), source: frame };
    const event = (data: unknown, overrides: Partial<{ origin: string; source: unknown }> = {}) => ({
        origin: 'http://localhost:3000',
        source: frame,
        data,
        ...overrides,
    });

    it('accepts ready and select from the preview frame on the website origin', () => {
        expect(parsePreviewMessage(event({ type: PREVIEW_MESSAGE.ready, path: '/over' }), expected)).toEqual({
            type: PREVIEW_MESSAGE.ready,
            path: '/over',
        });
        expect(
            parsePreviewMessage(
                event({ type: PREVIEW_MESSAGE.select, sectionId: 's1', field: 'title', itemId: '' }),
                expected,
            ),
        ).toEqual({ type: PREVIEW_MESSAGE.select, sectionId: 's1', field: 'title', itemId: undefined });
    });

    it('ignores another origin, another window, and a page that is not framed', () => {
        const data = { type: PREVIEW_MESSAGE.select, sectionId: 's1' };

        expect(parsePreviewMessage(event(data, { origin: 'https://evil.example' }), expected)).toBeUndefined();
        expect(parsePreviewMessage(event(data, { source: {} }), expected)).toBeUndefined();
        expect(parsePreviewMessage(event(data, { source: null }), { ...expected, source: null })).toBeUndefined();
    });

    it('ignores unknown or malformed payloads', () => {
        expect(parsePreviewMessage(event('brickhouse:preview:select'), expected)).toBeUndefined();
        expect(parsePreviewMessage(event({ type: 'other' }), expected)).toBeUndefined();
        expect(parsePreviewMessage(event({ type: PREVIEW_MESSAGE.select }), expected)).toBeUndefined();
        expect(parsePreviewMessage(event({ type: PREVIEW_MESSAGE.ready, path: 4 }), expected)).toBeUndefined();
    });
});
