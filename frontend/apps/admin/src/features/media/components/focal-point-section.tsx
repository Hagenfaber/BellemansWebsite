import { useState } from 'react';
import type { FocalPoint, MediaItem, NormalizedRect } from '../types';
import { knownDimensions } from '../utils/media-labels';
import { MEDIA_TEXT } from '../utils/media-text';
import { aspectRatio, CROP_ASPECTS, type CropAspect, visibleCrop } from '../utils/visible-crop';
import { CropPreviews } from './crop-previews';
import { FocalPointPicker } from './focal-point-picker';
import { PanelSection } from './panel-section';

type FocalPointSectionProps = {
    media: MediaItem;
    value: FocalPoint;
    onChange: (next: FocalPoint) => void;
};

/** The outline of the chosen crop on the picker; none without a choice or without known dimensions. */
const cropFrame = (
    media: MediaItem,
    label: CropAspect['label'] | undefined,
    focal: FocalPoint,
): NormalizedRect | undefined => {
    const aspect = CROP_ASPECTS.find((candidate) => candidate.label === label);
    const dimensions = knownDimensions(media);
    if (!aspect || !dimensions) {
        return undefined;
    }

    return visibleCrop(dimensions, aspectRatio(aspect), focal);
};

/** An image's focal point: the picker on the large preview, with the crops it produces beside it. */
export const FocalPointSection = ({ media, value, onChange }: FocalPointSectionProps) => {
    const [selectedCrop, setSelectedCrop] = useState<CropAspect['label']>();

    return (
        <PanelSection title={MEDIA_TEXT.focalPoint.heading} className="gap-4">
            <FocalPointPicker
                media={media}
                value={value}
                onChange={onChange}
                frame={cropFrame(media, selectedCrop, value)}
            />
            <CropPreviews media={media} focal={value} selected={selectedCrop} onSelect={setSelectedCrop} />
        </PanelSection>
    );
};
