import { useEffect, useRef, useState } from 'react';

export type CopyStatus = 'idle' | 'copied' | 'failed';

const FEEDBACK_MS = 2000;

type UseCopyToClipboardReturn = {
    /** The outcome of the last copy, back to idle after a moment. */
    status: CopyStatus;
    copy: (text: string) => Promise<void>;
};

/**
 * Copies text with the async Clipboard API and reports the outcome, failures too: the API is missing
 * outside a secure context and can be refused. A repeated copy restarts the feedback.
 */
export const useCopyToClipboard = (): UseCopyToClipboardReturn => {
    const [status, setStatus] = useState<CopyStatus>('idle');
    const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

    useEffect(() => () => clearTimeout(timer.current), []);

    const report = (next: CopyStatus) => {
        clearTimeout(timer.current);
        setStatus(next);
        timer.current = setTimeout(() => setStatus('idle'), FEEDBACK_MS);
    };

    const copy = async (text: string) => {
        try {
            await navigator.clipboard.writeText(text);
            report('copied');
        } catch {
            report('failed');
        }
    };

    return { status, copy };
};
