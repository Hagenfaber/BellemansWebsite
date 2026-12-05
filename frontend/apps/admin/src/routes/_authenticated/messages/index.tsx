import { createFileRoute } from '@tanstack/react-router';
import { MessagesPage } from '@/features/messages/components';
import { MESSAGES_TEXT } from '@/features/messages/utils';
import { requireCapability } from '@/lib/auth/require-capability';
import { APP_TEXT } from '@/lib/ui-text';

/** Contact messages are sensitive: content admins only, and the API refuses anyone else a 403. */
export const Route = createFileRoute('/_authenticated/messages/')({
    beforeLoad: ({ context }) => requireCapability(context, 'manageMessages'),
    head: () => ({ meta: [{ title: APP_TEXT.documentTitle(MESSAGES_TEXT.heading) }] }),
    component: MessagesPage,
});
