import { Badge } from '@brickhouse/ui/ui/badge';
import { MEDIA_TEXT } from '../utils/media-text';

type UsageCountBadgeProps = {
    count: number;
};

/** "3× gebruikt" in mint, or a quiet "Niet gebruikt": whether the file can be deleted at a glance. */
export const UsageCountBadge = ({ count }: UsageCountBadgeProps) => {
    if (count > 0) {
        return <Badge variant="accent">{MEDIA_TEXT.grid.used(count)}</Badge>;
    }

    return <Badge variant="muted">{MEDIA_TEXT.grid.unused}</Badge>;
};
