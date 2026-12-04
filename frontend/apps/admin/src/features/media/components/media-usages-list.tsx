import type { MediaUsage } from '../types';
import { usageKey } from '../utils/media-labels';
import { MEDIA_TEXT } from '../utils/media-text';
import { MediaUsageItem } from './media-usage-item';

type MediaUsagesListProps = {
    usages: MediaUsage[];
};

/** Every place that uses the file, each linking to where it can be changed; or that there is none. */
export const MediaUsagesList = ({ usages }: MediaUsagesListProps) => {
    if (usages.length === 0) {
        return <p className="text-sm text-muted-foreground">{MEDIA_TEXT.usages.none}</p>;
    }

    return (
        <ul className="grid gap-2">
            {usages.map((usage) => (
                <MediaUsageItem key={usageKey(usage)} usage={usage} />
            ))}
        </ul>
    );
};
