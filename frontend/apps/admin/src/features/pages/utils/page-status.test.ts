import { describe, expect, it } from 'vitest';
import { localStatus } from './page-status';

describe('localStatus', () => {
    it('is draft without a published version, published when equal, changed otherwise', () => {
        const document = { sections: [{ id: 'a' }] };

        expect(localStatus(document, null)).toBe('draft');
        expect(localStatus(document, structuredClone(document))).toBe('published');
        expect(localStatus(document, { sections: [] })).toBe('changed');
    });
});
