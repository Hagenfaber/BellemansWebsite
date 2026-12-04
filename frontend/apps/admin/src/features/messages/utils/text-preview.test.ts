import { describe, expect, it } from 'vitest';
import { previewText } from './text-preview';

describe('previewText', () => {
    it('keeps a text that fits', () => {
        expect(previewText('{"error":"invalid"}', 200)).toEqual({ text: '{"error":"invalid"}', truncated: false });
        expect(previewText('abc', 3)).toEqual({ text: 'abc', truncated: false });
    });

    it('cuts a longer text and says so', () => {
        expect(previewText('abcdef', 3)).toEqual({ text: 'abc…', truncated: true });
    });

    it('does not end the preview in whitespace', () => {
        expect(previewText('ab  cdef', 4)).toEqual({ text: 'ab…', truncated: true });
    });
});
