import type { components } from '@generated/schema';

/** The notification to the practice, or one language's automatic reply to the visitor. */
export type ContactEmailTemplate = components['schemas']['ContactEmailTemplateResponse'];
/** Every template, the placeholders they may use, and one auto-reply per site language. */
export type ContactEmailTemplates = components['schemas']['ContactEmailTemplatesResponse'];
export type ContactEmailKind = ContactEmailTemplate['kind'];
export type ContactEmailPreview = components['schemas']['ContactEmailPreviewResponse'];
/** What the editor asks the preview for: always a subject and html (the API also accepts null). */
export type ContactEmailPreviewRequest = Pick<TemplateDraft, 'subject' | 'html'> & { kind: ContactEmailKind };
/** What the e-mail provider answered to a test mail. */
export type ContactEmailTestResult = components['schemas']['TestContactEmailResponse'];

/** What the editor changes of a template; `enabled` only matters for an auto-reply. */
export type TemplateDraft = Pick<ContactEmailTemplate, 'enabled' | 'subject' | 'html'>;

/** The two fields the placeholder chips can insert into. */
export type TemplateField = 'subject' | 'html';
