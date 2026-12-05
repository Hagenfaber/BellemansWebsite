import { createFileRoute } from '@tanstack/react-router';
import { ContactEmailsPage } from '@/features/contact-emails/components';
import { CONTACT_EMAILS_TEXT } from '@/features/contact-emails/utils';
import { requireCapability } from '@/lib/auth/require-capability';
import { APP_TEXT } from '@/lib/ui-text';

/** The contact e-mail templates sit with the messages: content admins only, like the messages. */
export const Route = createFileRoute('/_authenticated/messages/templates')({
    beforeLoad: ({ context }) => requireCapability(context, 'manageMessages'),
    head: () => ({ meta: [{ title: APP_TEXT.documentTitle(CONTACT_EMAILS_TEXT.heading) }] }),
    component: ContactEmailsPage,
});
