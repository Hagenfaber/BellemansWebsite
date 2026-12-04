import { createFileRoute } from '@tanstack/react-router';
import { RedirectsPage } from '@/features/redirects/components';
import { REDIRECTS_TEXT } from '@/features/redirects/utils';
import { requireCapability } from '@/lib/auth/require-capability';
import { APP_TEXT } from '@/lib/ui-text';

/** Content admins only: anyone else is sent to the dashboard, and the API refuses them a 403 anyway. */
export const Route = createFileRoute('/_authenticated/redirects')({
    beforeLoad: ({ context }) => requireCapability(context, 'manageRedirects'),
    head: () => ({ meta: [{ title: APP_TEXT.documentTitle(REDIRECTS_TEXT.heading) }] }),
    component: RedirectsPage,
});
