import type { KeyboardEvent, PointerEvent } from 'react';
import type { FocalPoint } from '../types';
import { focalPointFromPointer, nudgeFocalPoint } from '../utils/focal-point';

type FocalPointControls = {
    onPointerDown: (event: PointerEvent<HTMLElement>) => void;
    onPointerMove: (event: PointerEvent<HTMLElement>) => void;
    onKeyDown: (event: KeyboardEvent<HTMLElement>) => void;
};

const PRIMARY_BUTTON = 0;

const pointUnder = (event: PointerEvent<HTMLElement>): FocalPoint =>
    focalPointFromPointer(event.clientX, event.clientY, event.currentTarget.getBoundingClientRect());

/**
 * Pointer and keyboard handling of the focal point picker, on the element that tightly wraps the image:
 * a click sets the point, a drag moves it (pointer capture keeps the drag going outside the image), and
 * the arrow keys nudge it, further with Shift.
 */
export const useFocalPointControls = (value: FocalPoint, onChange: (next: FocalPoint) => void): FocalPointControls => ({
    onPointerDown: (event) => {
        if (event.button !== PRIMARY_BUTTON) {
            return;
        }

        event.currentTarget.setPointerCapture(event.pointerId);
        onChange(pointUnder(event));
    },
    onPointerMove: (event) => {
        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
            onChange(pointUnder(event));
        }
    },
    onKeyDown: (event) => {
        const next = nudgeFocalPoint(value, event.key, { large: event.shiftKey });
        if (!next) {
            return;
        }

        event.preventDefault();
        onChange(next);
    },
});
