import { describe, expect, it } from 'vitest';
import type { FocalPoint, NormalizedRect } from '../types';
import { aspectRatio, CROP_ASPECTS, visibleCrop } from './visible-crop';

/**
 * The CSS rule itself, in pixels: cover scales the image to fill a box, object-position offsets it by
 * (box − scaled) · percentage, and the visible part is whatever of the scaled image lies inside the box.
 */
const cssVisibleRect = (
    image: { width: number; height: number },
    box: { width: number; height: number },
    position: FocalPoint,
): NormalizedRect => {
    const scale = Math.max(box.width / image.width, box.height / image.height);
    const scaledWidth = image.width * scale;
    const scaledHeight = image.height * scale;
    const offsetX = (box.width - scaledWidth) * position.x;
    const offsetY = (box.height - scaledHeight) * position.y;
    return {
        x: -offsetX / scaledWidth,
        y: -offsetY / scaledHeight,
        width: box.width / scaledWidth,
        height: box.height / scaledHeight,
    };
};

const expectRect = (actual: NormalizedRect, expected: NormalizedRect) => {
    expect(actual.x).toBeCloseTo(expected.x, 10);
    expect(actual.y).toBeCloseTo(expected.y, 10);
    expect(actual.width).toBeCloseTo(expected.width, 10);
    expect(actual.height).toBeCloseTo(expected.height, 10);
};

const LANDSCAPE = { width: 1600, height: 900 };
const PORTRAIT = { width: 800, height: 1200 };

describe('visibleCrop', () => {
    it('shows the whole image when the aspect ratios match', () => {
        expectRect(visibleCrop(LANDSCAPE, 16 / 9, { x: 0.2, y: 0.9 }), { x: 0, y: 0, width: 1, height: 1 });
    });

    it('crops the sides of a wide image in a square, centred on the focal point', () => {
        expectRect(visibleCrop(LANDSCAPE, 1, { x: 0.5, y: 0.5 }), { x: 0.21875, y: 0, width: 0.5625, height: 1 });
    });

    it('moves the crop with the focal point, keeping it inside the image', () => {
        expectRect(visibleCrop(LANDSCAPE, 1, { x: 0, y: 0.5 }), { x: 0, y: 0, width: 0.5625, height: 1 });
        expectRect(visibleCrop(LANDSCAPE, 1, { x: 1, y: 0.5 }), { x: 0.4375, y: 0, width: 0.5625, height: 1 });
    });

    it('crops the top and bottom of a tall image in a wide box', () => {
        const crop = visibleCrop(PORTRAIT, 21 / 9, { x: 0.5, y: 0.25 });

        expect(crop.width).toBe(1);
        expect(crop.x).toBe(0);
        expect(crop.height).toBeCloseTo(2 / 3 / (21 / 9), 10);
        expect(crop.y).toBeCloseTo((1 - crop.height) * 0.25, 10);
    });

    it('matches the CSS rule for every crop aspect, image shape and focal point', () => {
        const images = [LANDSCAPE, PORTRAIT, { width: 1000, height: 1000 }, { width: 6000, height: 400 }];
        const focals = [
            { x: 0, y: 0 },
            { x: 0.5, y: 0.5 },
            { x: 0.83, y: 0.12 },
            { x: 1, y: 1 },
        ];
        for (const image of images) {
            for (const aspect of CROP_ASPECTS) {
                for (const focal of focals) {
                    const box = { width: 300 * aspectRatio(aspect), height: 300 };
                    expectRect(visibleCrop(image, aspectRatio(aspect), focal), cssVisibleRect(image, box, focal));
                }
            }
        }
    });

    it('stays inside the image at extreme aspect ratios', () => {
        const panorama = visibleCrop({ width: 10_000, height: 10 }, 4 / 5, { x: 1, y: 1 });
        const sliver = visibleCrop({ width: 10, height: 10_000 }, 21 / 9, { x: 0, y: 1 });

        expect(panorama.x + panorama.width).toBeCloseTo(1, 10);
        expect(panorama.height).toBe(1);
        expect(sliver.y + sliver.height).toBeCloseTo(1, 10);
        expect(sliver.width).toBe(1);
    });

    it('clamps a focal point outside 0..1', () => {
        expectRect(visibleCrop(LANDSCAPE, 1, { x: 3, y: -1 }), visibleCrop(LANDSCAPE, 1, { x: 1, y: 0 }));
    });

    it('is the whole image for unknown or impossible sizes', () => {
        const whole = { x: 0, y: 0, width: 1, height: 1 };

        expect(visibleCrop({ width: 0, height: 900 }, 1, { x: 0.5, y: 0.5 })).toEqual(whole);
        expect(visibleCrop(LANDSCAPE, 0, { x: 0.5, y: 0.5 })).toEqual(whole);
        expect(visibleCrop(LANDSCAPE, Number.NaN, { x: 0.5, y: 0.5 })).toEqual(whole);
    });
});

describe('CROP_ASPECTS', () => {
    it('are the four ratios the website uses', () => {
        expect(CROP_ASPECTS.map((aspect) => aspect.label)).toEqual(['16:9', '1:1', '4:5', '21:9']);
        expect(aspectRatio(CROP_ASPECTS[0])).toBeCloseTo(16 / 9, 10);
    });
});
