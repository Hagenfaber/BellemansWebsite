import { describe, expect, it } from 'vitest';
import { PREVIEW_MESSAGE } from './preview-messages';
import { focusMessage, nextPreviewReadiness, type PreviewFrameEvent, refreshMessage } from './preview-readiness';

const readinessAfter = (events: PreviewFrameEvent[]): boolean => events.reduce(nextPreviewReadiness, false);

describe('preview readiness', () => {
    it("stays ready when the website's ready arrives before the iframe's load, so refresh and focus are still sent", () => {
        const ready = readinessAfter(['sourceChanged', 'readyReceived', 'frameLoaded']);

        expect(ready).toBe(true);
        expect(refreshMessage(ready, 3)).toEqual({ type: PREVIEW_MESSAGE.refresh });
        expect(focusMessage(ready, 'hero')).toEqual({ type: PREVIEW_MESSAGE.focus, sectionId: 'hero' });
    });

    it('is ready after ready, also when the load came first', () => {
        expect(readinessAfter(['sourceChanged', 'frameLoaded', 'readyReceived'])).toBe(true);
    });

    it('waits for a new ready after the address changes, and sends nothing meanwhile', () => {
        const ready = readinessAfter(['sourceChanged', 'readyReceived', 'sourceChanged', 'frameLoaded']);

        expect(ready).toBe(false);
        expect(refreshMessage(ready, 3)).toBeUndefined();
        expect(focusMessage(ready, 'hero')).toBeUndefined();
    });

    it('sends no refresh before a revision is known and no focus without a section', () => {
        expect(refreshMessage(true, 0)).toBeUndefined();
        expect(focusMessage(true, undefined)).toBeUndefined();
    });
});
