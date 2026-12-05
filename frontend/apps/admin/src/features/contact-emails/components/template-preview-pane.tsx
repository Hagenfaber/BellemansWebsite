import { cn } from '@brickhouse/ui/utils';
import { useId } from 'react';
import type { TemplatePreview } from '../hooks/use-template-preview';
import { CONTACT_EMAILS_TEXT } from '../utils/contact-emails-text';

type TemplatePreviewPaneProps = {
    preview: TemplatePreview;
};

/**
 * The e-mail as the API renders it with sample data: the subject above, the html in an iframe with every
 * sandbox restriction (`sandbox=""`), so the template's html can neither run scripts nor reach the admin.
 */
export const TemplatePreviewPane = ({ preview }: TemplatePreviewPaneProps) => {
    const id = useId();
    const text = CONTACT_EMAILS_TEXT.preview;
    const problems = Object.values(preview.errors);

    return (
        <section aria-labelledby={id} className="grid min-w-0 content-start gap-2">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 id={id} className="text-sm font-semibold text-primary">
                    {text.heading}
                </h3>
                <p role="status" className="text-xs text-muted-foreground">
                    {preview.loading ? text.loading : text.sample}
                </p>
            </div>
            {problems.length > 0 && (
                <div
                    role="alert"
                    className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive"
                >
                    <p className="font-medium">{text.invalid}</p>
                    <ul className="list-disc pl-5">
                        {problems.map((problem) => (
                            <li key={problem}>{problem}</li>
                        ))}
                    </ul>
                </div>
            )}
            {preview.failed && (
                <p role="alert" className="text-sm text-destructive">
                    {text.failed}
                </p>
            )}
            {preview.empty && (
                <p className="rounded-lg border border-dashed border-primary/20 p-8 text-center text-sm text-muted-foreground">
                    {text.empty}
                </p>
            )}
            {preview.preview && (
                <div
                    className={cn(
                        'overflow-hidden rounded-lg border border-border transition-opacity',
                        (preview.loading || problems.length > 0) && 'opacity-60',
                    )}
                >
                    <p className="break-words border-b border-border bg-muted px-3 py-2 text-sm">
                        <span className="text-muted-foreground">{text.subject}</span>{' '}
                        <span className="font-medium">{preview.preview.subject}</span>
                    </p>
                    <iframe
                        sandbox=""
                        srcDoc={preview.preview.html}
                        title={text.frameTitle}
                        className="block h-[36rem] w-full border-0 bg-white"
                    />
                </div>
            )}
        </section>
    );
};
