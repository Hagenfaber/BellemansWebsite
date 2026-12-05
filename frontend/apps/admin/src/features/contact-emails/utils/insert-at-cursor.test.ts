import { describe, expect, it } from 'vitest';
import { insertAtCursor, placeholderToken } from './insert-at-cursor';

describe('insertAtCursor', () => {
    it('inserts at the caret and puts the caret after the inserted text', () => {
        expect(insertAtCursor({ value: 'Hallo !', start: 6, end: 6 }, '{{name}}')).toEqual({
            value: 'Hallo {{name}}!',
            caret: 14,
        });
    });

    it('replaces the selected text', () => {
        expect(insertAtCursor({ value: 'Beste klant,', start: 6, end: 11 }, '{{name}}')).toEqual({
            value: 'Beste {{name}},',
            caret: 14,
        });
    });

    it('accepts a selection made backwards', () => {
        expect(insertAtCursor({ value: 'abcdef', start: 4, end: 2 }, 'X').value).toBe('abXef');
    });

    it('keeps positions outside the value within it', () => {
        expect(insertAtCursor({ value: 'abc', start: 10, end: 10 }, 'X')).toEqual({ value: 'abcX', caret: 4 });
        expect(insertAtCursor({ value: 'abc', start: -1, end: -1 }, 'X')).toEqual({ value: 'Xabc', caret: 1 });
    });

    it('inserts into an empty field', () => {
        expect(insertAtCursor({ value: '', start: 0, end: 0 }, '{{email}}')).toEqual({ value: '{{email}}', caret: 9 });
    });
});

describe('placeholderToken', () => {
    it('wraps a placeholder name in double braces', () => {
        expect(placeholderToken('name')).toBe('{{name}}');
    });

    it('leaves a placeholder that already has its braces alone', () => {
        expect(placeholderToken('{{phone}}')).toBe('{{phone}}');
    });
});
