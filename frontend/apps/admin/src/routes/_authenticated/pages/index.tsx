import { createFileRoute } from '@tanstack/react-router';
import { PagesPage } from '@/features/pages/components';
import { PAGES_TEXT } from '@/features/pages/utils';
import { APP_TEXT } from '@/lib/ui-text';

export const Route = createFileRoute('/_authenticated/pages/')({
    head: () => ({ meta: [{ title: APP_TEXT.documentTitle(PAGES_TEXT.overview.heading) }] }),
    component: PagesPage,
});
