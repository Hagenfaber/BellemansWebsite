import { describe, expect, it } from 'vitest';
import { ApiError, HTTP_STATUS, hasStatus, isClientError, UnauthorizedError, unwrap } from './api-error';

const response = (status: number) => new Response(null, { status });

describe('unwrap', () => {
    it('returns the payload of a successful call', () => {
        expect(unwrap({ data: [1, 2], response: response(200) })).toEqual([1, 2]);
    });

    it('turns a failed call into an ApiError with the status and the problem', () => {
        const problem = { detail: 'No language with code xx was found.', validationKeys: ['Language.NotFound'] };

        const call = () => unwrap({ error: problem, response: response(404) });

        expect(call).toThrow(ApiError);
        try {
            call();
        } catch (error) {
            expect(error).toMatchObject({ status: 404, problem, message: problem.detail });
        }
    });

    it('copes with an empty error body', () => {
        expect(() => unwrap({ error: '', response: response(502) })).toThrow('HTTP 502');
    });
});

describe('isClientError', () => {
    it('is true for 4xx answers and a lost session, which retrying will not change', () => {
        expect(isClientError(new ApiError(HTTP_STATUS.forbidden, undefined))).toBe(true);
        expect(isClientError(new ApiError(HTTP_STATUS.badRequest, undefined))).toBe(true);
        expect(isClientError(new UnauthorizedError())).toBe(true);
    });

    it('is false for server errors and network failures', () => {
        expect(isClientError(new ApiError(503, undefined))).toBe(false);
        expect(isClientError(new TypeError('Failed to fetch'))).toBe(false);
    });
});

describe('hasStatus', () => {
    it('matches only an ApiError with that status', () => {
        expect(hasStatus(new ApiError(403, undefined), HTTP_STATUS.forbidden)).toBe(true);
        expect(hasStatus(new ApiError(404, undefined), HTTP_STATUS.forbidden)).toBe(false);
        expect(hasStatus(new Error('403'), HTTP_STATUS.forbidden)).toBe(false);
    });
});
