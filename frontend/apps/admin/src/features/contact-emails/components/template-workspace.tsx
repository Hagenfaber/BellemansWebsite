import { Badge } from '@brickhouse/ui/ui/badge';
import { Button } from '@brickhouse/ui/ui/button';
import type { ReactNode } from 'react';
import { formatDateTime } from '@/lib/format';
import type { ContactEmailDrafts } from '../hooks/use-contact-email-drafts';
import { useCursorInsert } from '../hooks/use-cursor-insert';
import { useTemplatePreview } from '../hooks/use-template-preview';
import type { ContactEmailTemplate } from '../types';
import { CONTACT_EMAILS_TEXT } from '../utils/contact-emails-text';
import { placeholderErrors } from '../utils/placeholder-errors';
import { TemplateFields } from './template-fields';
import { TemplatePreviewPane } from './template-preview-pane';
import { TestEmailControl } from './test-email-control';

type TemplateWorkspaceProps = {
    template: ContactEmailTemplate;
    drafts: ContactEmailDrafts;
    placeholders: readonly string[];
    /** Above the fields, such as the auto-reply's on/off switch. */
    controls?: ReactNode;
    /** Next to "Opslaan", such as "Standaard herstellen". */
    actions?: ReactNode;
};

const savedText = (template: ContactEmailTemplate): string | undefined => {
    if (template.updatedAt) {
        return CONTACT_EMAILS_TEXT.meta.updated(formatDateTime(template.updatedAt), template.updatedBy);
    }

    return template.isDefault ? undefined : CONTACT_EMAILS_TEXT.meta.neverSaved;
};

/**
 * One template's editor: the fields with placeholder chips beside a live preview, then "Opslaan", the
 * card's own actions and the test mail. An unknown placeholder is flagged while typing; otherwise errors
 * from the last save win over those of the live preview.
 */
export const TemplateWorkspace = ({ template, drafts, placeholders, controls, actions }: TemplateWorkspaceProps) => {
    const draft = drafts.draftOf(template);
    const changed = drafts.isChanged(template);
    const saving = drafts.isSaving(template);
    const preview = useTemplatePreview(template.kind, draft);
    const onChange = (field: 'subject' | 'html', value: string) => drafts.change(template, { [field]: value });
    const cursor = useCursorInsert(onChange);
    const errors = { ...preview.errors, ...drafts.errorsOf(template), ...placeholderErrors(draft, placeholders) };
    const saved = savedText(template);
    const text = CONTACT_EMAILS_TEXT;

    return (
        <div className="grid gap-5">
            {controls}
            <div className="grid gap-6 xl:grid-cols-2">
                <TemplateFields
                    draft={draft}
                    errors={errors}
                    placeholders={placeholders}
                    cursor={cursor}
                    onChange={onChange}
                />
                <TemplatePreviewPane preview={preview} />
            </div>
            <div className="grid gap-4 border-t border-primary/10 pt-4">
                <div className="flex flex-wrap items-center gap-2">
                    <Button type="button" disabled={!changed || saving} onClick={() => void drafts.save(template)}>
                        {saving ? text.save.pending : text.save.action}
                    </Button>
                    {actions}
                    {changed && <Badge variant="muted">{text.meta.unsaved}</Badge>}
                    {saved && <p className="text-xs text-muted-foreground">{saved}</p>}
                </div>
                <TestEmailControl template={template} changed={changed} />
            </div>
        </div>
    );
};
