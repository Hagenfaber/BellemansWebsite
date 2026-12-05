import type { ContactEmailKind, ContactEmailPreviewRequest, TemplateDraft } from '../types';

/**
 * What the preview endpoint renders for the current draft, or undefined while the subject or html is
 * still empty: there is nothing to show yet, and the API would only answer that they are required.
 */
export const previewRequest = (
    kind: ContactEmailKind,
    { subject, html }: Pick<TemplateDraft, 'subject' | 'html'>,
): ContactEmailPreviewRequest | undefined =>
    subject.trim() === '' || html.trim() === '' ? undefined : { kind, subject, html };
