import { cn } from '@brickhouse/ui/utils';
import type { FocalPoint, MediaItem } from '../types';
import { objectPosition } from '../utils/focal-point';
import { MEDIA_TEXT } from '../utils/media-text';
import { CROP_ASPECTS, type CropAspect } from '../utils/visible-crop';
import { MediaImage } from './media-image';
import { PanelSection } from './panel-section';

type CropPreviewsProps = {
    media: Pick<MediaItem, 'url' | 'srcset' | 'thumbnailUrl'>;
    focal: FocalPoint;
    /** The crop outlined on the picker, if any. */
    selected: CropAspect['label'] | undefined;
    onSelect: (label: CropAspect['label'] | undefined) => void;
};

/**
 * The image as the website crops it, live: each preview is a box of that ratio with `object-fit: cover`
 * and `object-position` at the focal point. Choosing one outlines that crop on the picker; choosing it
 * again hides the outline.
 */
export const CropPreviews = ({ media, focal, selected, onSelect }: CropPreviewsProps) => {
    const text = MEDIA_TEXT.crops;
    const position = objectPosition(focal);

    return (
        <PanelSection title={text.heading} description={text.description}>
            <ul className="grid grid-cols-2 items-start gap-3 sm:grid-cols-4">
                {CROP_ASPECTS.map((aspect) => {
                    const pressed = selected === aspect.label;
                    return (
                        <li key={aspect.label}>
                            <button
                                type="button"
                                aria-pressed={pressed}
                                aria-label={text.show(aspect.label)}
                                onClick={() => onSelect(pressed ? undefined : aspect.label)}
                                className={cn(
                                    'grid w-full gap-1 rounded-md p-1 text-left transition-colors hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                                    pressed && 'bg-accent/60 hover:bg-accent/60',
                                )}
                            >
                                <span
                                    className="block overflow-hidden rounded bg-muted"
                                    style={{ aspectRatio: `${aspect.width} / ${aspect.height}` }}
                                >
                                    <MediaImage
                                        src={media.thumbnailUrl ?? media.url}
                                        srcSet={media.srcset ?? undefined}
                                        sizes="12rem"
                                        alt=""
                                        draggable={false}
                                        className="size-full object-cover"
                                        style={{ objectPosition: position }}
                                    />
                                </span>
                                <span className="text-xs font-medium text-primary">{aspect.label}</span>
                            </button>
                        </li>
                    );
                })}
            </ul>
        </PanelSection>
    );
};
