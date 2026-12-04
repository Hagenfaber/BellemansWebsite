import { describe, expect, it } from 'vitest';
import { ApiError } from './api-error';
import { FORM_ERROR_FIELD, isValidationError, toFieldErrors, type ValidationMessages } from './problem-details';

const MESSAGES: ValidationMessages = {
    'Language.CodeInvalid': { field: 'code', message: 'Ongeldige taalcode.' },
    'Language.DefaultCannotBeDeleted': { field: '', message: 'De standaardtaal kan niet weg.' },
};

describe('toFieldErrors', () => {
    it('uses the app wording for a known validation key, on its field', () => {
        const error = new ApiError(400, {
            errors: { code: ["'FR' is not a valid language code."] },
            validationKeys: ['Language.CodeInvalid'],
        });

        expect(toFieldErrors(error, MESSAGES)).toEqual({ code: 'Ongeldige taalcode.' });
    });

    it("falls back to the server's message for a key the app does not know", () => {
        const error = new ApiError(400, {
            errors: { name: ['The language name may be at most 100 characters.'] },
            validationKeys: ['Language.NameTooLong'],
        });

        expect(toFieldErrors(error, MESSAGES)).toEqual({ name: 'The language name may be at most 100 characters.' });
    });

    it('puts a failure without a field on the form', () => {
        const error = new ApiError(400, {
            errors: { '': ['nl is the default'] },
            validationKeys: ['Language.DefaultCannotBeDeleted'],
        });

        expect(toFieldErrors(error, MESSAGES)).toEqual({ [FORM_ERROR_FIELD]: 'De standaardtaal kan niet weg.' });
    });

    it('reads v2 issues: a known code in the app wording, otherwise the message on the first path segment', () => {
        const error = new ApiError(400, {
            issues: [
                { severity: 'error', code: 'Language.CodeInvalid', message: 'Bad code.', path: 'code' },
                { severity: 'error', code: 'Redirect.Loop', message: 'Creates a loop.', path: 'toPath' },
                { severity: 'error', code: 'Slug.Invalid', message: 'Bad slug.', path: 'localized.en.slug' },
            ],
        });

        expect(toFieldErrors(error, MESSAGES)).toEqual({
            code: 'Ongeldige taalcode.',
            toPath: 'Creates a loop.',
            localized: 'Bad slug.',
        });
    });

    it('uses the detail when the problem names no field and no key', () => {
        const error = new ApiError(409, { detail: 'Conflict.' });

        expect(toFieldErrors(error, MESSAGES)).toEqual({ [FORM_ERROR_FIELD]: 'Conflict.' });
    });
});

describe('isValidationError', () => {
    it('is true for 400 and 409 only', () => {
        expect(isValidationError(new ApiError(400, undefined))).toBe(true);
        expect(isValidationError(new ApiError(409, undefined))).toBe(true);
        expect(isValidationError(new ApiError(403, undefined))).toBe(false);
        expect(isValidationError(new Error('400'))).toBe(false);
    });
});
