import { describe, expect, it } from 'vitest';
import { ApiError } from '@/lib/api/api-error';
import { summarizeTestRefusal, summarizeTestResult } from './test-result';

describe('summarizeTestResult', () => {
    it('reports a sent test mail without the provider text', () => {
        expect(summarizeTestResult({ success: true, statusCode: 202, responseText: 'Accepted' })).toEqual({
            success: true,
            message: 'De testmail is verstuurd naar de ingestelde ontvangers.',
            responseText: null,
        });
    });

    it('reports a refused test mail with the HTTP status and the provider text', () => {
        expect(summarizeTestResult({ success: false, statusCode: 403, responseText: 'ErrorAccessDenied' })).toEqual({
            success: false,
            message: 'De testmail kon niet verstuurd worden (HTTP 403).',
            responseText: 'ErrorAccessDenied',
        });
    });

    it('says there was no answer after a timeout', () => {
        expect(summarizeTestResult({ success: false, statusCode: null, responseText: '' })).toEqual({
            success: false,
            message: 'De testmail kon niet verstuurd worden (geen antwoord).',
            responseText: null,
        });
    });
});

describe('summarizeTestRefusal', () => {
    it('words a refused test mail in Dutch', () => {
        const error = new ApiError(400, {
            detail: "Save the automatic reply in 'en' before sending a test e-mail.",
            validationKeys: ['contactEmail.notSaved'],
            errors: { '': ["Save the automatic reply in 'en' before sending a test e-mail."] },
        });

        expect(summarizeTestRefusal(error)).toEqual({
            success: false,
            message:
                'Sla eerst een onderwerp en HTML op voor dit automatische antwoord; de testmail gebruikt het opgeslagen sjabloon.',
            responseText: null,
        });
    });

    it('leaves other failures to the toast', () => {
        expect(summarizeTestRefusal(new ApiError(500, null))).toBeUndefined();
        expect(summarizeTestRefusal(null)).toBeUndefined();
    });
});
