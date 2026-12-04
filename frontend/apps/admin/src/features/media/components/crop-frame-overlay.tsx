import type { NormalizedRect } from '../types';

type CropFrameOverlayProps = {
    frame: NormalizedRect;
};

const percent = (fraction: number) => `${fraction * 100}%`;

/** What one crop keeps of the image: a white frame, everything outside it dimmed (the parent clips). */
export const CropFrameOverlay = ({ frame }: CropFrameOverlayProps) => (
    <span
        aria-hidden="true"
        className="pointer-events-none absolute border-2 border-white shadow-[0_0_0_9999px_rgb(0_0_0/0.5)]"
        style={{
            left: percent(frame.x),
            top: percent(frame.y),
            width: percent(frame.width),
            height: percent(frame.height),
        }}
    />
);
