import { Button } from '@brickhouse/ui/ui/button';
import { ExternalLink } from 'lucide-react';
import { PageHeader } from '@/components/layout';
import { ActivityFeed } from '@/features/activity/components';
import { ExportButton } from '@/features/export/components';
import { FailedMessagesAlert } from '@/features/messages/components';
import { useAuth } from '@/lib/auth/use-auth';
import { useSiteConfig } from '@/lib/use-site-config';
import { DASHBOARD_TEXT } from '../utils/dashboard-text';
import { LanguagesOverviewCard } from './languages-overview-card';
import { PageStatusCard } from './page-status-card';

/** Where things stand: failed messages, pages needing attention, translation progress and recent activity. */
export const DashboardPage = () => {
    const { session } = useAuth();
    const { websiteUrl } = useSiteConfig();

    return (
        <>
            <PageHeader
                title={DASHBOARD_TEXT.heading}
                description={
                    <>
                        <p>{DASHBOARD_TEXT.welcome(session.name)}</p>
                        <p>{DASHBOARD_TEXT.publishDelay}</p>
                    </>
                }
            >
                <ExportButton />
                <Button asChild variant="outline">
                    <a href={websiteUrl} target="_blank" rel="noreferrer">
                        <ExternalLink aria-hidden="true" />
                        {DASHBOARD_TEXT.viewWebsite}
                    </a>
                </Button>
            </PageHeader>
            <FailedMessagesAlert />
            <div className="grid gap-6 xl:grid-cols-2">
                <PageStatusCard />
                <ActivityFeed limit={12} />
                <LanguagesOverviewCard />
            </div>
        </>
    );
};
