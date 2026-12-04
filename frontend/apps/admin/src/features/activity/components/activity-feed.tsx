import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@brickhouse/ui/ui/card';
import { LoadingBlock, QueryErrorMessage } from '@/components/feedback';
import { useAuth } from '@/lib/auth/use-auth';
import { useMinuteClock } from '@/lib/hooks/use-minute-clock';
import { useActivityQuery } from '../api/use-activity-query';
import { activityTarget } from '../utils/activity-target';
import { ACTIVITY_TEXT } from '../utils/activity-text';
import { ActivityItem } from './activity-item';

type ActivityFeedProps = {
    /** How many of the most recent entries to show. */
    limit?: number;
};

/** The dashboard's "Recente activiteit": who changed what, newest first, with a link to it. */
export const ActivityFeed = ({ limit = 20 }: ActivityFeedProps) => {
    const { data: entries, error, isPending, refetch } = useActivityQuery(limit);
    const { can } = useAuth();
    const now = useMinuteClock();

    return (
        <Card>
            <CardHeader>
                <CardTitle asChild>
                    <h2>{ACTIVITY_TEXT.heading}</h2>
                </CardTitle>
                <CardDescription>{ACTIVITY_TEXT.description}</CardDescription>
            </CardHeader>
            <CardContent>
                {isPending && <LoadingBlock rows={3} />}
                {error && <QueryErrorMessage error={error} message={ACTIVITY_TEXT.loadFailed} onRetry={refetch} />}
                {entries?.length === 0 && <p className="text-sm text-muted-foreground">{ACTIVITY_TEXT.empty}</p>}
                {entries && entries.length > 0 && (
                    <ol className="divide-y divide-primary/10">
                        {entries.map((entry, index) => (
                            <ActivityItem
                                // The API gives entries no id; the list is only ever replaced as a whole.
                                key={`${entry.at}-${index}`}
                                entry={entry}
                                target={activityTarget(entry, can)}
                                now={now}
                            />
                        ))}
                    </ol>
                )}
            </CardContent>
        </Card>
    );
};
