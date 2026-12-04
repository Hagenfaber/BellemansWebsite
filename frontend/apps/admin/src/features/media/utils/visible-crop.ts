import type { FocalPoint, NormalizedRect } from '../types';
import { clampUnit } from './focal-point';

type ImageSize = { width: number; height: number };

const FULL_IMAGE: NormalizedRect = { x: 0, y: 0, width: 1, height: 1 };

/** The aspect ratios the website crops images to, as the crop previews show them. */
export const CROP_ASPECTS = [
    { label: '16:9', width: 16, height: 9 },
    { label: '1:1', width: 1, height: 1 },
    { label: '4:5', width: 4, height: 5 },
    { label: '21:9', width: 21, height: 9 },
] as const;

export type CropAspect = (typeof CROP_ASPECTS)[number];

export const aspectRatio = (aspect: CropAspect): number => aspect.width / aspect.height;

const isPositive = (value: number): boolean => Number.isFinite(value) && value > 0;

/**
 * The part of the image that stays visible in a box of `targetAspect` (width / height) under
 * `object-fit: cover` with `object-position` at the focal point, in fractions of the image.
 *
 * Cover scales the image by s = max(boxW / imageW, boxH / imageH), so the box shows boxW / (s · imageW)
 * of the width: targetAspect / imageAspect, at most 1. CSS offsets the scaled image by
 * (box − scaled) · percentage, so the crop starts at (1 − shown) · focal along each axis: the focal
 * point moves the crop, but never past the edge of the image.
 */
export const visibleCrop = (size: ImageSize, targetAspect: number, focal: FocalPoint): NormalizedRect => {
    if (!isPositive(size.width) || !isPositive(size.height) || !isPositive(targetAspect)) {
        return FULL_IMAGE;
    }

    const imageAspect = size.width / size.height;
    const width = Math.min(1, targetAspect / imageAspect);
    const height = Math.min(1, imageAspect / targetAspect);
    return {
        x: (1 - width) * clampUnit(focal.x),
        y: (1 - height) * clampUnit(focal.y),
        width,
        height,
    };
};
