import { createFileRoute } from '@tanstack/react-router';
import { DashboardPage } from '@/features/dashboard/components';
import { DASHBOARD_TEXT } from '@/features/dashboard/utils';
import { APP_TEXT } from '@/lib/ui-text';

export const Route = createFileRoute('/_authenticated/')({
    head: () => ({ meta: [{ title: APP_TEXT.documentTitle(DASHBOARD_TEXT.heading) }] }),
    component: DashboardPage,
});
