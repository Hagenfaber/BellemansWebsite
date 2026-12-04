import { describe, expect, it } from 'vitest';
import { ApiError, UnauthorizedError } from '@/lib/api/api-error';
import type { MediaUsage } from '../types';
import { mediaInUseUsages } from './media-in-use';

const usage: MediaUsage = {
    targetType: 'page',
    targetId: '0193a6a0-0000-7000-8000-000000000001',
    targetLabel: 'Over ons',
    sectionId: '0193a6a0-0000-7000-8000-0000000000s1',
    sectionLabel: 'Hero',
    field: 'image',
    document: 'published',
};

describe('mediaInUseUsages', () => {
    it('reads the usages from a 409 problem', () => {
        const error = new ApiError(409, { title: 'In use', status: 409, usages: [usage] });

        expect(mediaInUseUsages(error)).toEqual([usage]);
    });

    it('is an empty list for a 409 that does not say where', () => {
        expect(mediaInUseUsages(new ApiError(409, { title: 'In use' }))).toEqual([]);
        expect(mediaInUseUsages(new ApiError(409, undefined))).toEqual([]);
    });

    it('is undefined for any other failure', () => {
        expect(mediaInUseUsages(new ApiError(404, { usages: [usage] }))).toBeUndefined();
        expect(mediaInUseUsages(new UnauthorizedError())).toBeUndefined();
        expect(mediaInUseUsages(new Error('boom'))).toBeUndefined();
    });
});
