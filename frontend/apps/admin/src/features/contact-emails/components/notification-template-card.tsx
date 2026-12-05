import { Badge } from '@brickhouse/ui/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@brickhouse/ui/ui/card';
import type { ContactEmailDrafts } from '../hooks/use-contact-email-drafts';
import type { ContactEmailTemplate } from '../types';
import { CONTACT_EMAILS_TEXT } from '../utils/contact-emails-text';
import { ResetNotificationButton } from './reset-notification-button';
import { TemplateWorkspace } from './template-workspace';

type NotificationTemplateCardProps = {
    template: ContactEmailTemplate;
    drafts: ContactEmailDrafts;
    placeholders: readonly string[];
};

/** "Melding aan jou": the e-mail to the practice, with "Standaard herstellen" once it is customised. */
export const NotificationTemplateCard = ({ template, drafts, placeholders }: NotificationTemplateCardProps) => {
    const text = CONTACT_EMAILS_TEXT.notification;

    return (
        <Card>
            <CardHeader>
                <div className="flex flex-wrap items-center gap-2">
                    <CardTitle asChild>
                        <h2 className="text-lg">{text.title}</h2>
                    </CardTitle>
                    {template.isDefault && <Badge variant="muted">{text.isDefault}</Badge>}
                </div>
                <CardDescription>{text.description}</CardDescription>
            </CardHeader>
            <CardContent>
                <TemplateWorkspace
                    template={template}
                    drafts={drafts}
                    placeholders={placeholders}
                    actions={
                        !template.isDefault && <ResetNotificationButton onReset={() => drafts.discard(template)} />
                    }
                />
            </CardContent>
        </Card>
    );
};
