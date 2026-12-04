import { describe, expect, it } from 'vitest';
import { redirectSchema } from './redirect-schema';
import { REDIRECT_RULE_MESSAGES } from './redirects-text';
import { validateRedirect } from './validate-redirect';

const valid = { fromPath: '/oude-pagina', toPath: '/nieuwe-pagina', statusCode: 301 };

describe('validateRedirect', () => {
    it('has no errors for a valid redirect', () => {
        expect(validateRedirect(valid)).toEqual({});
        expect(validateRedirect({ ...valid, statusCode: 302 })).toEqual({});
    });

    it('reports each invalid path on its own field', () => {
        expect(validateRedirect({ ...valid, fromPath: 'oud', toPath: '/nieuw pad' })).toEqual({
            fromPath: REDIRECT_RULE_MESSAGES.pathLeadingSlash,
            toPath: REDIRECT_RULE_MESSAGES.pathWhitespace,
        });
    });

    it('refuses a redirect to the same path once both are normalised', () => {
        expect(validateRedirect({ ...valid, fromPath: '/over/', toPath: '//Over' })).toEqual({
            toPath: REDIRECT_RULE_MESSAGES.samePaths,
        });
    });

    it('does not compare paths that are invalid anyway', () => {
        expect(validateRedirect({ ...valid, fromPath: '', toPath: '' })).toEqual({
            fromPath: REDIRECT_RULE_MESSAGES.pathRequired,
            toPath: REDIRECT_RULE_MESSAGES.pathRequired,
        });
    });

    it('only accepts 301 and 302', () => {
        expect(validateRedirect({ ...valid, statusCode: 307 })).toEqual({
            statusCode: REDIRECT_RULE_MESSAGES.statusInvalid,
        });
    });
});

describe('redirectSchema', () => {
    it('normalises both paths in what it sends', () => {
        expect(redirectSchema.parse({ fromPath: ' //Oude//Pagina/ ', toPath: '/nieuw/', statusCode: 302 })).toEqual({
            fromPath: '/oude/pagina',
            toPath: '/nieuw',
            statusCode: 302,
        });
    });

    it('puts each rule on its field', () => {
        const issues = redirectSchema.safeParse({ fromPath: '/a?b', toPath: '/a', statusCode: 300 }).error?.issues;

        expect(issues?.map((issue) => [issue.path.join('.'), issue.message])).toEqual([
            ['fromPath', REDIRECT_RULE_MESSAGES.pathQueryOrFragment],
            ['statusCode', REDIRECT_RULE_MESSAGES.statusInvalid],
        ]);
    });
});
