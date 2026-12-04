import { describe, expect, it } from 'vitest';
import { ApiError } from '@/lib/api/api-error';
import { EDITOR_TEXT } from './editor-text';
import { describeTranslationFailure } from './translation-failure';

describe('describeTranslationFailure', () => {
    it('says machine translation is not set up on a 404, and that it failed otherwise', () => {
        expect(describeTranslationFailure(new ApiError(404, undefined))).toBe(EDITOR_TEXT.translate.unavailable);
        expect(describeTranslationFailure(new ApiError(502, undefined))).toBe(EDITOR_TEXT.translate.failed);
        expect(describeTranslationFailure(new TypeError('Failed to fetch'))).toBe(EDITOR_TEXT.translate.failed);
    });
});
