import { useMemo } from 'react';
import { useDebouncedValue } from '@/features/media/hooks';
import { type FieldErrors, isValidationError, toFieldErrors } from '@/lib/api/problem-details';
import { useContactEmailPreviewQuery } from '../api/use-contact-email-preview-query';
import type { ContactEmailKind, ContactEmailPreview, TemplateDraft } from '../types';
import { PREVIEW_DELAY_MS } from '../utils/contact-email-rules';
import { CONTACT_EMAIL_VALIDATION_MESSAGES } from '../utils/contact-emails-text';
import { previewRequest } from '../utils/preview-request';

export type TemplatePreview = {
    /** The last successful rendering; kept while a newer one loads or fails. */
    preview: ContactEmailPreview | undefined;
    /** Nothing to render yet: the subject or the html is empty. */
    empty: boolean;
    loading: boolean;
    /** The API refused the draft (an unknown placeholder), per field, as the editor shows it. */
    errors: FieldErrors;
    /** The preview failed for another reason than the draft. */
    failed: boolean;
};

const NO_ERRORS: FieldErrors = {};

/** The draft rendered by the API with sample data, asked for once typing pauses. */
export const useTemplatePreview = (
    kind: ContactEmailKind,
    { subject, html }: Pick<TemplateDraft, 'subject' | 'html'>,
): TemplatePreview => {
    const request = useMemo(() => previewRequest(kind, { subject, html }), [kind, subject, html]);
    const settled = useDebouncedValue(request, PREVIEW_DELAY_MS);
    const query = useContactEmailPreviewQuery(settled);
    const { error } = query;
    const refused = isValidationError(error);

    return {
        preview: request ? query.data : undefined,
        empty: request === undefined,
        loading: request !== undefined && (request !== settled || query.isFetching),
        errors: isValidationError(error) ? toFieldErrors(error, CONTACT_EMAIL_VALIDATION_MESSAGES) : NO_ERRORS,
        failed: error !== null && !refused,
    };
};
