import { formatDateTime, formatFileSize } from '@/lib/format';
import type { MediaItem } from '../types';
import { knownDimensions } from '../utils/media-labels';
import { MEDIA_TEXT } from '../utils/media-text';
import { MediaUrlField } from './media-url-field';
import { PanelSection } from './panel-section';

type MediaMetadataProps = {
    media: MediaItem;
};

/** What the file is: type, size, dimensions, who uploaded it and when, and its public URL. */
export const MediaMetadata = ({ media }: MediaMetadataProps) => {
    const text = MEDIA_TEXT.metadata;
    const dimensions = knownDimensions(media);

    return (
        <PanelSection title={text.heading}>
            <dl className="grid grid-cols-[max-content_minmax(0,1fr)] gap-x-4 gap-y-1.5 text-sm">
                <dt className="text-muted-foreground">{text.type}</dt>
                <dd>
                    {MEDIA_TEXT.kinds[media.kind]} · <code className="text-xs">{media.contentType}</code>
                </dd>
                <dt className="text-muted-foreground">{text.size}</dt>
                <dd>{formatFileSize(media.size)}</dd>
                {dimensions && (
                    <>
                        <dt className="text-muted-foreground">{text.dimensions}</dt>
                        <dd>{text.dimensionsValue(dimensions.width, dimensions.height)}</dd>
                    </>
                )}
                <dt className="text-muted-foreground">{text.created}</dt>
                <dd>
                    <time dateTime={media.createdAt}>
                        {text.createdValue(formatDateTime(media.createdAt), media.createdBy)}
                    </time>
                </dd>
            </dl>
            <MediaUrlField url={media.url} />
        </PanelSection>
    );
};
