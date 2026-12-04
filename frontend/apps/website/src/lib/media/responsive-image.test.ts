import { describe, expect, it } from 'vitest';
import { IMAGE } from '@/lib/site/test-fixtures';
import { aspectRatio, dimensionAttributes, focalPosition, IMAGE_SIZES, imageLoading } from './responsive-image';

describe('focalPosition', () => {
    it('turns the focal point into object-position percentages', () => {
        expect(focalPosition(IMAGE)).toBe('25% 75%');
        expect(focalPosition({ focalX: 0.5, focalY: 0.5 })).toBe('50% 50%');
    });

    it('clamps values outside 0–1', () => {
        expect(focalPosition({ focalX: -1, focalY: 3 })).toBe('0% 100%');
    });
});

describe('imageLoading', () => {
    it('loads the priority image eagerly with high fetch priority', () => {
        expect(imageLoading(true)).toEqual({ loading: 'eager', decoding: 'async', fetchPriority: 'high' });
    });

    it('lazy-loads every other image', () => {
        expect(imageLoading(false)).toEqual({ loading: 'lazy', decoding: 'async', fetchPriority: undefined });
    });
});

describe('dimensionAttributes', () => {
    it('passes the original size to reserve the aspect ratio', () => {
        expect(dimensionAttributes(IMAGE)).toEqual({ width: 1366, height: 2048 });
    });

    it('leaves unknown sizes out', () => {
        expect(dimensionAttributes({ width: 0, height: 0 })).toEqual({});
    });
});

describe('aspectRatio', () => {
    it("pins the original's ratio so renditions with rounded heights lay out identically", () => {
        expect(aspectRatio(IMAGE)).toBe('1366 / 2048');
        expect(aspectRatio({ width: 0, height: 10 })).toBeUndefined();
    });
});

describe('IMAGE_SIZES', () => {
    it('describes half-width columns from the md breakpoint', () => {
        expect(IMAGE_SIZES.half).toBe('(min-width: 768px) 50vw, 100vw');
    });
});
