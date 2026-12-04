import { type OutgoingPreviewMessage, PREVIEW_MESSAGE } from './preview-messages';

/** What happens to the preview frame: a new address, the iframe's `load`, or the website's `ready`. */
export type PreviewFrameEvent = 'sourceChanged' | 'frameLoaded' | 'readyReceived';

/**
 * Whether the preview can take messages after `event`. Only a new address makes it unready again. The
 * iframe's `load` can fire after the website already said it is ready, so it must not reset anything.
 */
export const nextPreviewReadiness = (ready: boolean, event: PreviewFrameEvent): boolean => {
    if (event === 'sourceChanged') {
        return false;
    }

    return event === 'readyReceived' ? true : ready;
};

/** The refresh to send once the preview is ready and a revision is known. */
export const refreshMessage = (ready: boolean, refreshKey: number): OutgoingPreviewMessage | undefined =>
    ready && refreshKey ? { type: PREVIEW_MESSAGE.refresh } : undefined;

/** The section to outline once the preview is ready. */
export const focusMessage = (ready: boolean, sectionId: string | undefined): OutgoingPreviewMessage | undefined =>
    ready && sectionId ? { type: PREVIEW_MESSAGE.focus, sectionId } : undefined;
