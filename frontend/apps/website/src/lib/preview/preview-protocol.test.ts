import { describe, expect, it } from 'vitest';
import {
    type CmsElement,
    findSelectTarget,
    PREVIEW_MESSAGES,
    parseAdminMessage,
    previewResponseHeaders,
    readyMessage,
    selectMessage,
} from './preview-protocol';

const ADMIN = 'http://localhost:3001';

describe('parseAdminMessage', () => {
    it('accepts refresh, focus and language from the admin origin', () => {
        expect(parseAdminMessage({ origin: ADMIN, data: { type: 'brickhouse:preview:refresh' } }, ADMIN)).toEqual({
            type: PREVIEW_MESSAGES.refresh,
        });
        expect(
            parseAdminMessage({ origin: ADMIN, data: { type: 'brickhouse:preview:focus', sectionId: 's1' } }, ADMIN),
        ).toEqual({ type: PREVIEW_MESSAGES.focus, sectionId: 's1' });
        expect(
            parseAdminMessage({ origin: ADMIN, data: { type: 'brickhouse:preview:language', language: 'en' } }, ADMIN),
        ).toEqual({ type: PREVIEW_MESSAGES.language, language: 'en' });
    });

    it('ignores every other origin', () => {
        const data = { type: 'brickhouse:preview:refresh' };
        expect(parseAdminMessage({ origin: 'https://evil.example', data }, ADMIN)).toBeUndefined();
        expect(parseAdminMessage({ origin: 'http://localhost:3000', data }, ADMIN)).toBeUndefined();
    });

    it('ignores unknown or incomplete messages', () => {
        expect(parseAdminMessage({ origin: ADMIN, data: 'brickhouse:preview:refresh' }, ADMIN)).toBeUndefined();
        expect(parseAdminMessage({ origin: ADMIN, data: { type: 'other' } }, ADMIN)).toBeUndefined();
        expect(parseAdminMessage({ origin: ADMIN, data: { type: 'brickhouse:preview:focus' } }, ADMIN)).toBeUndefined();
        expect(
            parseAdminMessage({ origin: ADMIN, data: { type: 'brickhouse:preview:language', language: '' } }, ADMIN),
        ).toBeUndefined();
    });
});

describe('outgoing messages', () => {
    it('builds ready and select in the contract shape', () => {
        expect(readyMessage('/over')).toEqual({ type: 'brickhouse:preview:ready', path: '/over' });
        expect(selectMessage({ sectionId: 's1', field: 'title', itemId: 'i1' })).toEqual({
            type: 'brickhouse:preview:select',
            sectionId: 's1',
            field: 'title',
            itemId: 'i1',
        });
    });
});

/** A minimal element tree: each node knows its attributes and parent, like `Element.closest`. */
const node = (attributes: Record<string, string>, parent: CmsElement | null = null): CmsElement => {
    const self: CmsElement = {
        getAttribute: (name) => attributes[name] ?? null,
        closest: (selector) => {
            const name = selector.slice(1, -1);
            return name in attributes ? self : (parent?.closest(selector) ?? null);
        },
    };
    return self;
};

describe('findSelectTarget', () => {
    const section = node({ 'data-cms-section-id': 's1' });
    const item = node({ 'data-cms-item-id': 'i1' }, section);
    const field = node({ 'data-cms-field': 'title' }, item);

    it('finds the section, item and field around the clicked element', () => {
        expect(findSelectTarget(node({}, field))).toEqual({ sectionId: 's1', field: 'title', itemId: 'i1' });
    });

    it('returns only the section when the click is outside fields and items', () => {
        expect(findSelectTarget(node({}, section))).toEqual({ sectionId: 's1' });
    });

    it('ignores clicks outside sections (navigation, footer)', () => {
        expect(findSelectTarget(node({ 'data-cms-field': 'x' }))).toBeUndefined();
    });
});

describe('previewResponseHeaders', () => {
    it('lets only the admin frame the preview and keeps it out of indexes and caches', () => {
        expect(previewResponseHeaders(ADMIN)).toEqual({
            'Content-Security-Policy': 'frame-ancestors http://localhost:3001',
            'X-Robots-Tag': 'noindex, nofollow',
            'Cache-Control': 'no-store',
        });
    });
});
