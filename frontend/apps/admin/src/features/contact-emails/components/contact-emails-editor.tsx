import { LeaveGuardDialog } from '@/features/editor/components';
import { useLeaveGuard } from '@/features/editor/hooks';
import type { Language } from '@/features/languages/types';
import { useContactEmailDrafts } from '../hooks/use-contact-email-drafts';
import type { ContactEmailTemplates } from '../types';
import { AutoReplyTemplateCard } from './auto-reply-template-card';
import { NotificationTemplateCard } from './notification-template-card';

type ContactEmailsEditorProps = {
    templates: ContactEmailTemplates;
    languages: readonly Language[];
};

/**
 * Both cards over one set of drafts. Leaving the page with unsaved edits saves them first, like the
 * rest of the admin; only when a save fails does the user choose between staying and leaving.
 */
export const ContactEmailsEditor = ({ templates, languages }: ContactEmailsEditorProps) => {
    const drafts = useContactEmailDrafts(templates);
    const guard = useLeaveGuard({ hasPendingChanges: drafts.hasPendingChanges, flush: drafts.flush });

    return (
        <>
            <NotificationTemplateCard
                template={templates.notification}
                drafts={drafts}
                placeholders={templates.placeholders}
            />
            <AutoReplyTemplateCard
                templates={templates.autoReplies}
                languages={languages}
                drafts={drafts}
                placeholders={templates.placeholders}
            />
            <LeaveGuardDialog
                open={guard.isBlocked}
                saving={guard.isSaving}
                onStay={guard.stay}
                onLeave={guard.leave}
            />
        </>
    );
};
