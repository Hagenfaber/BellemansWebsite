import type { FocalPoint } from '../types';

/** Where the Admin API puts the focal point of a new image. */
export const CENTER_FOCAL_POINT: FocalPoint = { x: 0.5, y: 0.5 };

const PRECISION = 1000;
const NUDGE_STEP = 0.01;
const LARGE_NUDGE_STEP = 0.1;

/** The direction each arrow key moves the point in. */
const NUDGE_DIRECTIONS: Readonly<Record<string, FocalPoint | undefined>> = {
    ArrowLeft: { x: -1, y: 0 },
    ArrowRight: { x: 1, y: 0 },
    ArrowUp: { x: 0, y: -1 },
    ArrowDown: { x: 0, y: 1 },
};

/** A fraction kept inside the image; anything that is not a number falls back to the middle. */
export const clampUnit = (value: number): number => {
    if (Number.isNaN(value)) {
        return CENTER_FOCAL_POINT.x;
    }

    return Math.min(Math.max(value, 0), 1);
};

const roundToPrecision = (value: number): number => Math.round(value * PRECISION) / PRECISION;

/** A focal point inside the image, rounded to 3 decimals as the Admin API stores it. */
export const toFocalPoint = (x: number, y: number): FocalPoint => ({
    x: roundToPrecision(clampUnit(x)),
    y: roundToPrecision(clampUnit(y)),
});

type PointerRect = Pick<DOMRectReadOnly, 'left' | 'top' | 'width' | 'height'>;

/** The focal point under the pointer, for an image drawn in `rect` (its bounding client rect). */
export const focalPointFromPointer = (clientX: number, clientY: number, rect: PointerRect): FocalPoint => {
    if (rect.width <= 0 || rect.height <= 0) {
        return CENTER_FOCAL_POINT;
    }

    return toFocalPoint((clientX - rect.left) / rect.width, (clientY - rect.top) / rect.height);
};

/**
 * The point moved by an arrow key: 0.01 per press, 0.1 with `large` (Shift). Undefined for any other
 * key, so the caller leaves that key to the browser.
 */
export const nudgeFocalPoint = (
    point: FocalPoint,
    key: string,
    { large }: { large: boolean },
): FocalPoint | undefined => {
    const direction = NUDGE_DIRECTIONS[key];
    if (!direction) {
        return undefined;
    }

    const step = large ? LARGE_NUDGE_STEP : NUDGE_STEP;
    return toFocalPoint(point.x + direction.x * step, point.y + direction.y * step);
};

/** A fraction as a whole percentage, for labels. */
export const focalPercent = (fraction: number): number => Math.round(fraction * 100);

const cssPercent = (fraction: number): string => `${Math.round(fraction * PRECISION) / 10}%`;

/** The CSS `object-position` that keeps the focal point in view: `{ x: 0.5, y: 0.4 }` is `"50% 40%"`. */
export const objectPosition = (point: FocalPoint): string => `${cssPercent(point.x)} ${cssPercent(point.y)}`;
