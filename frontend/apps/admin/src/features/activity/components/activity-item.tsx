import { formatDateTime } from '@/lib/format';
import type { ActivityEntry } from '../types';
import { activityActor, describeActivityAction } from '../utils/activity-action';
import type { ActivityTarget } from '../utils/activity-target';
import { activityTime } from '../utils/activity-time';
import { ActivityTargetLink } from './activity-target-link';

type ActivityItemProps = {
    entry: ActivityEntry;
    target: ActivityTarget;
    /** The moment relative times are measured from. */
    now: number;
};

/** "Jonas heeft een pagina gepubliceerd", what it was about, and how long ago. */
export const ActivityItem = ({ entry, target, now }: ActivityItemProps) => (
    <li className="flex items-start justify-between gap-3 py-3">
        <div className="min-w-0 space-y-0.5 text-sm">
            <p>
                <span className="font-medium">{activityActor(entry.user)}</span> {describeActivityAction(entry.action)}
            </p>
            <p className="break-words">
                <ActivityTargetLink target={target} />
            </p>
        </div>
        <time
            dateTime={entry.at}
            title={formatDateTime(entry.at)}
            className="shrink-0 whitespace-nowrap text-xs text-muted-foreground"
        >
            {activityTime(entry.at, now)}
        </time>
    </li>
);
