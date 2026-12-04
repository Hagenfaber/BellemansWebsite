import { type RefObject, useCallback, useEffect, useRef, useState } from 'react';
import {
    type IncomingPreviewMessage,
    type OutgoingPreviewMessage,
    PREVIEW_MESSAGE,
    parsePreviewMessage,
} from '../utils/preview-messages';

type UsePreviewChannelOptions = {
    frame: RefObject<HTMLIFrameElement | null>;
    /** The website's origin: the only one messages are sent to and accepted from. */
    origin: string;
    onSelect: (message: Extract<IncomingPreviewMessage, { type: typeof PREVIEW_MESSAGE.select }>) => void;
};

type UsePreviewChannelReturn = {
    ready: boolean;
    send: (message: OutgoingPreviewMessage) => void;
    /** A new frame load starts unready until it says it is ready again. */
    reset: () => void;
};

/** Talks to the website's preview mode in the iframe, origin-checked in both directions. */
export const usePreviewChannel = ({ frame, origin, onSelect }: UsePreviewChannelOptions): UsePreviewChannelReturn => {
    const [ready, setReady] = useState(false);
    const onSelectRef = useRef(onSelect);
    onSelectRef.current = onSelect;

    useEffect(() => {
        const receive = (event: MessageEvent) => {
            const message = parsePreviewMessage(event, { origin, source: frame.current?.contentWindow });
            if (message?.type === PREVIEW_MESSAGE.ready) {
                setReady(true);
                return;
            }

            if (message?.type === PREVIEW_MESSAGE.select) {
                onSelectRef.current(message);
            }
        };

        window.addEventListener('message', receive);
        return () => window.removeEventListener('message', receive);
    }, [frame, origin]);

    const send = useCallback(
        (message: OutgoingPreviewMessage) => frame.current?.contentWindow?.postMessage(message, origin),
        [frame, origin],
    );

    return { ready, send, reset: useCallback(() => setReady(false), []) };
};
