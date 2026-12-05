import { Input } from '@brickhouse/ui/ui/input';
import { Label } from '@brickhouse/ui/ui/label';
import { Textarea } from '@brickhouse/ui/ui/textarea';
import { useId } from 'react';
import { FormError } from '@/components/form';
import { CharacterCount } from '@/features/editor/components';
import { type FieldErrors, FORM_ERROR_FIELD } from '@/lib/api/problem-details';
import type { CursorInsert } from '../hooks/use-cursor-insert';
import type { TemplateDraft, TemplateField } from '../types';
import { SUBJECT_MAX_LENGTH } from '../utils/contact-email-rules';
import { CONTACT_EMAILS_TEXT } from '../utils/contact-emails-text';
import { PlaceholderChips } from './placeholder-chips';

type TemplateFieldsProps = {
    draft: TemplateDraft;
    errors: FieldErrors;
    placeholders: readonly string[];
    cursor: CursorInsert;
    onChange: (field: TemplateField, value: string) => void;
};

const describedBy = (...ids: (string | false)[]): string | undefined => ids.filter(Boolean).join(' ') || undefined;

/** The subject, the placeholder chips and the html, each with the API's verdict on it. */
export const TemplateFields = ({ draft, errors, placeholders, cursor, onChange }: TemplateFieldsProps) => {
    const id = useId();
    const text = CONTACT_EMAILS_TEXT.editor;
    const subjectError = errors.subject;
    const htmlError = errors.html;

    return (
        <div className="grid min-w-0 content-start gap-4">
            <div className="grid gap-1.5">
                <div className="flex items-baseline justify-between gap-2">
                    <Label htmlFor={`${id}-subject`}>{text.subject}</Label>
                    <CharacterCount
                        id={`${id}-subject-count`}
                        length={draft.subject.length}
                        limit={SUBJECT_MAX_LENGTH}
                    />
                </div>
                <Input
                    ref={cursor.subjectRef}
                    id={`${id}-subject`}
                    value={draft.subject}
                    onChange={(event) => onChange('subject', event.target.value)}
                    onFocus={() => cursor.track('subject')}
                    aria-invalid={subjectError !== undefined}
                    aria-describedby={describedBy(
                        `${id}-subject-count`,
                        subjectError !== undefined && `${id}-subject-error`,
                    )}
                    autoComplete="off"
                    className="bg-card"
                />
                {subjectError && (
                    <p id={`${id}-subject-error`} role="alert" className="text-sm text-destructive">
                        {subjectError}
                    </p>
                )}
            </div>
            <PlaceholderChips placeholders={placeholders} onInsert={cursor.insert} />
            <div className="grid gap-1.5">
                <Label htmlFor={`${id}-html`}>{text.html}</Label>
                <p id={`${id}-html-hint`} className="text-xs text-muted-foreground">
                    {text.htmlHint}
                </p>
                <Textarea
                    ref={cursor.htmlRef}
                    id={`${id}-html`}
                    value={draft.html}
                    onChange={(event) => onChange('html', event.target.value)}
                    onFocus={() => cursor.track('html')}
                    aria-invalid={htmlError !== undefined}
                    aria-describedby={describedBy(`${id}-html-hint`, htmlError !== undefined && `${id}-html-error`)}
                    spellCheck={false}
                    autoComplete="off"
                    className="min-h-[28rem] bg-card font-mono text-xs leading-normal"
                />
                {htmlError && (
                    <p id={`${id}-html-error`} role="alert" className="text-sm text-destructive">
                        {htmlError}
                    </p>
                )}
            </div>
            <FormError message={errors[FORM_ERROR_FIELD]} />
        </div>
    );
};
