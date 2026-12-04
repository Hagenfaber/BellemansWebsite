import { describe, expect, it } from 'vitest';
import type { ContactFormTexts } from '../types';
import { fieldErrorText, mapContactResponse, parseValidationKeys } from './contact-response';

const TEXTS = {
    nameRequiredError: 'Vul je naam in.',
    emailInvalidError: 'Vul een geldig e-mailadres in.',
    messageTooLongError: 'Je bericht mag maximaal 5000 tekens lang zijn.',
    phoneTooLongError: '',
    invalidFieldError: 'Controleer dit veld.',
} as ContactFormTexts;

describe('mapContactResponse', () => {
    it('maps 202 to sent', () => {
        expect(mapContactResponse(202, { id: 'x' })).toEqual({ kind: 'sent' });
    });

    it('maps 429 to rate-limited', () => {
        expect(mapContactResponse(429, { title: 'Too Many Requests' })).toEqual({ kind: 'rate-limited' });
    });

    it('maps 400 with validation keys per field', () => {
        const body = {
            errors: { email: ['bad'] },
            validationKeys: { email: ['contact.email.invalid'], name: ['contact.name.required'] },
        };
        expect(mapContactResponse(400, body)).toEqual({
            kind: 'invalid',
            fields: { email: ['contact.email.invalid'], name: ['contact.name.required'] },
        });
    });

    it('accepts validation keys as a flat list', () => {
        expect(parseValidationKeys({ validationKeys: ['contact.message.tooLong', 'other.x.y', 42] })).toEqual({
            message: ['contact.message.tooLong'],
        });
    });

    it('treats a 400 without usable keys, 5xx and anything else as failed', () => {
        expect(mapContactResponse(400, { title: 'Bad Request' })).toEqual({ kind: 'failed' });
        expect(mapContactResponse(400, { validationKeys: { website: ['contact.website.x'] } })).toEqual({
            kind: 'failed',
        });
        expect(mapContactResponse(503, {})).toEqual({ kind: 'failed' });
        expect(mapContactResponse(500, undefined)).toEqual({ kind: 'failed' });
        expect(mapContactResponse(200, {})).toEqual({ kind: 'failed' });
    });
});

describe('fieldErrorText', () => {
    it('maps the first key of a field to its Dutch text', () => {
        expect(fieldErrorText(['contact.name.required'], TEXTS)).toBe('Vul je naam in.');
        expect(fieldErrorText(['contact.email.invalid', 'contact.email.tooLong'], TEXTS)).toBe(
            'Vul een geldig e-mailadres in.',
        );
        expect(fieldErrorText(['contact.message.tooLong'], TEXTS)).toBe(
            'Je bericht mag maximaal 5000 tekens lang zijn.',
        );
    });

    it('falls back to the general field error for unknown rules or empty texts', () => {
        expect(fieldErrorText(['contact.email.blocked'], TEXTS)).toBe('Controleer dit veld.');
        expect(fieldErrorText(['contact.phone.tooLong'], TEXTS)).toBe('Controleer dit veld.');
    });

    it('is undefined for a field without errors', () => {
        expect(fieldErrorText(undefined, TEXTS)).toBeUndefined();
        expect(fieldErrorText([], TEXTS)).toBeUndefined();
    });
});
