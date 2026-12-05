import { Button } from '@brickhouse/ui/ui/button';
import { cn } from '@brickhouse/ui/utils';
import { Send } from 'lucide-react';
import { useId } from 'react';
import { ExpandableText } from '@/features/messages/components';
import { useSendTestEmailMutation } from '../api/use-send-test-email-mutation';
import type { ContactEmailTemplate } from '../types';
import { CONTACT_EMAILS_TEXT } from '../utils/contact-emails-text';
import { canSendTest } from '../utils/template-draft';
import { summarizeTestRefusal, summarizeTestResult } from '../utils/test-result';

type TestEmailControlProps = {
    template: ContactEmailTemplate;
    /** The test uses the saved template, so it waits until the edits are saved. */
    changed: boolean;
};

const hintFor = (template: ContactEmailTemplate, changed: boolean): string => {
    const text = CONTACT_EMAILS_TEXT.test;
    if (changed) {
        return text.unsavedHint;
    }

    return canSendTest(template) ? text.hint : text.neverSavedHint;
};

/** "Testmail sturen" and what the e-mail provider answered, sent to the configured recipients. */
export const TestEmailControl = ({ template, changed }: TestEmailControlProps) => {
    const id = useId();
    const mutation = useSendTestEmailMutation();
    const text = CONTACT_EMAILS_TEXT.test;
    const result = mutation.data ? summarizeTestResult(mutation.data) : summarizeTestRefusal(mutation.error);

    return (
        <div className="grid gap-2">
            <div className="flex flex-wrap items-center gap-2">
                <Button
                    type="button"
                    variant="outline"
                    disabled={changed || !canSendTest(template) || mutation.isPending}
                    aria-describedby={`${id}-hint`}
                    onClick={() => mutation.mutate(template)}
                >
                    <Send aria-hidden="true" />
                    {mutation.isPending ? text.pending : text.action}
                </Button>
                <p id={`${id}-hint`} className="text-xs text-muted-foreground">
                    {hintFor(template, changed)}
                </p>
            </div>
            <div role="status">
                {result && (
                    <div
                        className={cn(
                            'grid gap-2 rounded-md border px-3 py-2 text-sm',
                            result.success
                                ? 'border-accent bg-accent/30 text-primary'
                                : 'border-destructive/40 bg-destructive/10 text-destructive',
                        )}
                    >
                        <p className="font-medium">{result.message}</p>
                        {result.responseText && (
                            <div className="grid gap-1 text-foreground">
                                <p className="text-xs text-muted-foreground">{text.response}</p>
                                <ExpandableText text={result.responseText} />
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};
