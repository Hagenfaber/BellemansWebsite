import type { FocalPoint } from '../types';

type FocalPointMarkerProps = {
    point: FocalPoint;
};

const OUTLINE = 'shadow-[0_0_0_1px_rgb(0_0_0/0.45)]';

/** The crosshair over the picker image: two hairlines through the point and a ring on it, light on dark. */
export const FocalPointMarker = ({ point }: FocalPointMarkerProps) => {
    const left = `${point.x * 100}%`;
    const top = `${point.y * 100}%`;

    return (
        <span aria-hidden="true" className="pointer-events-none absolute inset-0">
            <span className={`absolute inset-y-0 w-px -translate-x-1/2 bg-white/80 ${OUTLINE}`} style={{ left }} />
            <span className={`absolute inset-x-0 h-px -translate-y-1/2 bg-white/80 ${OUTLINE}`} style={{ top }} />
            <span
                className={`absolute size-7 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-accent/40 ${OUTLINE}`}
                style={{ left, top }}
            />
        </span>
    );
};
