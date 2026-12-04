import { describe, expect, it } from 'vitest';
import {
    CENTER_FOCAL_POINT,
    clampUnit,
    focalPercent,
    focalPointFromPointer,
    nudgeFocalPoint,
    objectPosition,
    toFocalPoint,
} from './focal-point';

const RECT = { left: 100, top: 50, width: 400, height: 200 };

describe('focalPointFromPointer', () => {
    it('is the pointer position as fractions of the image rect', () => {
        expect(focalPointFromPointer(300, 150, RECT)).toEqual({ x: 0.5, y: 0.5 });
        expect(focalPointFromPointer(100, 50, RECT)).toEqual({ x: 0, y: 0 });
        expect(focalPointFromPointer(500, 250, RECT)).toEqual({ x: 1, y: 1 });
    });

    it('rounds to 3 decimals', () => {
        expect(focalPointFromPointer(100 + 400 / 3, 50 + 200 / 3, RECT)).toEqual({ x: 0.333, y: 0.333 });
        expect(focalPointFromPointer(101.32, 52.46, RECT)).toEqual({ x: 0.003, y: 0.012 });
    });

    it('clamps a pointer dragged outside the image to its edge', () => {
        expect(focalPointFromPointer(20, -40, RECT)).toEqual({ x: 0, y: 0 });
        expect(focalPointFromPointer(900, 1000, RECT)).toEqual({ x: 1, y: 1 });
        expect(focalPointFromPointer(-5, 260, RECT)).toEqual({ x: 0, y: 1 });
    });

    it('falls back to the centre for an image that is not laid out yet', () => {
        expect(focalPointFromPointer(10, 10, { left: 0, top: 0, width: 0, height: 0 })).toEqual(CENTER_FOCAL_POINT);
    });
});

describe('nudgeFocalPoint', () => {
    const middle = { x: 0.5, y: 0.5 };

    it('moves 0.01 per arrow key', () => {
        expect(nudgeFocalPoint(middle, 'ArrowLeft', { large: false })).toEqual({ x: 0.49, y: 0.5 });
        expect(nudgeFocalPoint(middle, 'ArrowRight', { large: false })).toEqual({ x: 0.51, y: 0.5 });
        expect(nudgeFocalPoint(middle, 'ArrowUp', { large: false })).toEqual({ x: 0.5, y: 0.49 });
        expect(nudgeFocalPoint(middle, 'ArrowDown', { large: false })).toEqual({ x: 0.5, y: 0.51 });
    });

    it('moves 0.1 with Shift', () => {
        expect(nudgeFocalPoint(middle, 'ArrowRight', { large: true })).toEqual({ x: 0.6, y: 0.5 });
        expect(nudgeFocalPoint(middle, 'ArrowUp', { large: true })).toEqual({ x: 0.5, y: 0.4 });
    });

    it('lands on exact decimals rather than drifting with floating point error', () => {
        let point = { x: 0.1, y: 0.7 };
        for (let press = 0; press < 3; press++) {
            point = nudgeFocalPoint(point, 'ArrowRight', { large: false }) ?? point;
        }

        expect(point).toEqual({ x: 0.13, y: 0.7 });
    });

    it('stops at the edges', () => {
        expect(nudgeFocalPoint({ x: 0.95, y: 0.05 }, 'ArrowRight', { large: true })).toEqual({ x: 1, y: 0.05 });
        expect(nudgeFocalPoint({ x: 0.95, y: 0.05 }, 'ArrowUp', { large: true })).toEqual({ x: 0.95, y: 0 });
        expect(nudgeFocalPoint({ x: 0, y: 1 }, 'ArrowLeft', { large: false })).toEqual({ x: 0, y: 1 });
        expect(nudgeFocalPoint({ x: 0, y: 1 }, 'ArrowDown', { large: false })).toEqual({ x: 0, y: 1 });
    });

    it('ignores any other key, so the browser keeps it', () => {
        expect(nudgeFocalPoint(middle, 'Enter', { large: false })).toBeUndefined();
        expect(nudgeFocalPoint(middle, 'a', { large: true })).toBeUndefined();
    });
});

describe('toFocalPoint and clampUnit', () => {
    it('keeps values inside 0..1', () => {
        expect(toFocalPoint(-0.2, 1.7)).toEqual({ x: 0, y: 1 });
        expect(clampUnit(Number.POSITIVE_INFINITY)).toBe(1);
    });

    it('turns NaN into the centre rather than an invalid point', () => {
        expect(toFocalPoint(Number.NaN, 0.25)).toEqual({ x: 0.5, y: 0.25 });
    });
});

describe('objectPosition', () => {
    it('is the focal point as CSS percentages', () => {
        expect(objectPosition({ x: 0.5, y: 0.4 })).toBe('50% 40%');
        expect(objectPosition({ x: 0, y: 1 })).toBe('0% 100%');
    });

    it('keeps a tenth of a percent, without floating point noise', () => {
        expect(objectPosition({ x: 0.333, y: 0.007 })).toBe('33.3% 0.7%');
        expect(objectPosition({ x: 0.29, y: 0.57 })).toBe('29% 57%');
    });
});

describe('focalPercent', () => {
    it('is a whole percentage for labels', () => {
        expect(focalPercent(0.333)).toBe(33);
        expect(focalPercent(0.006)).toBe(1);
    });
});
