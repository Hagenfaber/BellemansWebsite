import { cn } from '@brickhouse/ui/utils';
import { useId, useState } from 'react';
import { RESPONSE_PREVIEW_LENGTH } from '../utils/message-rules';
import { MESSAGES_TEXT } from '../utils/messages-text';
import { previewText } from '../utils/text-preview';

type ExpandableTextProps = {
    text: string;
    className?: string;
};

/**
 * Raw text from the e-mail provider (a response or an error) as written, in a scrollable block that is
 * focusable for keyboard scrolling. Long text starts truncated, with "Volledig tonen".
 */
export const ExpandableText = ({ text, className }: ExpandableTextProps) => {
    const id = useId();
    const [expanded, setExpanded] = useState(false);
    const preview = previewText(text, RESPONSE_PREVIEW_LENGTH);
    const attempts = MESSAGES_TEXT.attempts;

    return (
        <div className={cn('grid min-w-0 justify-items-start gap-1', className)}>
            <pre
                id={id}
                tabIndex={0}
                className="max-h-48 w-full overflow-auto whitespace-pre-wrap break-all rounded-md bg-muted p-2 font-mono text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
                {expanded ? text : preview.text}
            </pre>
            {preview.truncated && (
                <button
                    type="button"
                    aria-expanded={expanded}
                    aria-controls={id}
                    onClick={() => setExpanded(!expanded)}
                    className="rounded-sm text-xs font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                    {expanded ? attempts.showLess : attempts.showMore}
                </button>
            )}
        </div>
    );
};
