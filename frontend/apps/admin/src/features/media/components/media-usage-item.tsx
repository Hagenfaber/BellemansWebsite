import { Badge } from '@brickhouse/ui/ui/badge';
import type { MediaUsage } from '../types';
import { MEDIA_TEXT } from '../utils/media-text';
import { UsageTargetLink } from './usage-target-link';

type MediaUsageItemProps = {
    usage: MediaUsage;
};

/** One place that uses the file: page or globals, the section and field, and draft or published. */
export const MediaUsageItem = ({ usage }: MediaUsageItemProps) => {
    const text = MEDIA_TEXT.usages;

    return (
        <li className="flex flex-wrap items-center gap-x-2 gap-y-1 rounded-lg border border-primary/10 bg-background px-3 py-2 text-sm">
            <span className="text-muted-foreground">{usage.targetType === 'page' ? text.page : text.globals}</span>
            <UsageTargetLink usage={usage} />
            {usage.sectionLabel && <span className="text-muted-foreground">· {text.section(usage.sectionLabel)}</span>}
            <span className="text-muted-foreground">
                · {text.field} <code className="text-xs">{usage.field}</code>
            </span>
            <Badge variant={usage.document === 'published' ? 'accent' : 'muted'} className="ml-auto">
                {text.document[usage.document === 'published' ? 'published' : 'draft']}
            </Badge>
        </li>
    );
};
