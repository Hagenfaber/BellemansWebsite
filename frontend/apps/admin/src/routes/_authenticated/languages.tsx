import { createFileRoute } from '@tanstack/react-router';
import { LanguagesPage } from '@/features/languages/components';
import { LANGUAGES_TEXT } from '@/features/languages/utils';
import { requireCapability } from '@/lib/auth/require-capability';
import { APP_TEXT } from '@/lib/ui-text';

/** Content admins only: anyone else is sent to the dashboard, and the API refuses them a 403 anyway. */
export const Route = createFileRoute('/_authenticated/languages')({
    beforeLoad: ({ context }) => requireCapability(context, 'manageLanguages'),
    head: () => ({ meta: [{ title: APP_TEXT.documentTitle(LANGUAGES_TEXT.heading) }] }),
    component: LanguagesPage,
});
