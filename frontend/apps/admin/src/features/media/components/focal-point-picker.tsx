import { useId } from 'react';
import { useFocalPointControls } from '../hooks/use-focal-point-controls';
import type { FocalPoint, MediaItem, NormalizedRect } from '../types';
import { focalPercent } from '../utils/focal-point';
import { knownDimensions } from '../utils/media-labels';
import { MEDIA_TEXT } from '../utils/media-text';
import { CropFrameOverlay } from './crop-frame-overlay';
import { FocalPointMarker } from './focal-point-marker';
import { MediaImage } from './media-image';

type FocalPointPickerProps = {
    media: Pick<MediaItem, 'url' | 'srcset' | 'width' | 'height'>;
    value: FocalPoint;
    onChange: (next: FocalPoint) => void;
    /** A crop to outline on the image, if one is chosen. */
    frame?: NormalizedRect;
};

/**
 * The large preview, which is also the focal point control: click or drag to set the point, arrow keys
 * to nudge it. A two-axis slider has no ARIA role of its own, so it is a slider whose value text names
 * both axes ("50% van links, 40% van boven"); `aria-valuenow` carries the horizontal one.
 */
export const FocalPointPicker = ({ media, value, onChange, frame }: FocalPointPickerProps) => {
    const controls = useFocalPointControls(value, onChange);
    const hintId = useId();
    const text = MEDIA_TEXT.focalPoint;
    const x = focalPercent(value.x);
    const y = focalPercent(value.y);
    const dimensions = knownDimensions(media);

    return (
        <div className="grid gap-2">
            <div
                role="slider"
                tabIndex={0}
                aria-label={text.label}
                aria-describedby={hintId}
                aria-orientation="horizontal"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={x}
                aria-valuetext={text.valueText(x, y)}
                {...controls}
                className="relative mx-auto w-fit max-w-full cursor-crosshair touch-none overflow-hidden rounded-lg bg-muted select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
                <MediaImage
                    src={media.url}
                    srcSet={media.srcset ?? undefined}
                    sizes="(min-width: 48rem) 44rem, 100vw"
                    alt=""
                    width={dimensions?.width}
                    height={dimensions?.height}
                    loading="eager"
                    draggable={false}
                    className="block h-auto max-h-[60vh] w-auto max-w-full"
                />
                {frame && <CropFrameOverlay frame={frame} />}
                <FocalPointMarker point={value} />
            </div>
            <p id={hintId} className="text-xs text-muted-foreground">
                {text.hint}
            </p>
        </div>
    );
};
