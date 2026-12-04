import { useEffect, useRef } from 'react';
import { useSiteConfig } from '@/lib/use-site-config';
import { usePreviewTokenQuery } from '../api/use-preview-token-query';
import { useElementWidth } from '../hooks/use-element-width';
import { usePreviewChannel } from '../hooks/use-preview-channel';
import type { PreviewDevice } from '../utils/builder-search';
import { PAGES_TEXT } from '../utils/pages-text';
import { buildPreviewUrl, PREVIEW_WIDTHS, previewScale } from '../utils/preview';
import { websiteOrigin } from '../utils/preview-messages';
import { focusMessage, refreshMessage } from '../utils/preview-readiness';
import { PreviewToolbar } from './preview-toolbar';

type PreviewPaneProps = {
    /** The website path to preview, e.g. `/en/over`; drafts are shown, also unpublished ones. */
    path: string;
    /** Changes after every successful save: the preview re-fetches the draft. */
    refreshKey: number;
    device: PreviewDevice;
    onDevice: (device: PreviewDevice) => void;
    language: string;
    languages: { code: string; name: string }[];
    onLanguage: (language: string) => void;
    /** Scrolled to and outlined in the preview. */
    focusSectionId?: string;
    onSelect?: (selection: { sectionId: string; field?: string; itemId?: string }) => void;
};

/** The real website in preview mode, at a device width, refreshed after each save; click a text to edit it. */
export const PreviewPane = (props: PreviewPaneProps) => {
    const { path, refreshKey, device, focusSectionId, onSelect } = props;
    const { websiteUrl } = useSiteConfig();
    const origin = websiteOrigin(websiteUrl);
    const token = usePreviewTokenQuery();
    const frame = useRef<HTMLIFrameElement>(null);
    const container = useRef<HTMLDivElement>(null);
    const width = useElementWidth(container);
    const channel = usePreviewChannel({ frame, origin, onSelect: (message) => onSelect?.(message) });
    const src = token.data ? buildPreviewUrl(websiteUrl, token.data.token, path) : undefined;
    const deviceWidth = PREVIEW_WIDTHS[device];
    const scale = previewScale(width, deviceWidth);
    const { ready, send, notify } = channel;

    useEffect(() => notify('sourceChanged'), [src, notify]);

    useEffect(() => {
        const message = refreshMessage(ready, refreshKey);
        if (message) {
            send(message);
        }
    }, [ready, refreshKey, send]);

    useEffect(() => {
        const message = focusMessage(ready, focusSectionId);
        if (message) {
            send(message);
        }
    }, [ready, focusSectionId, send]);

    return (
        <section aria-label={PAGES_TEXT.preview.heading} className="flex h-full min-h-0 flex-col gap-2">
            <PreviewToolbar {...props} openUrl={src} />
            <div
                ref={container}
                className="relative min-h-0 flex-1 overflow-hidden rounded-lg border border-border bg-muted"
            >
                {!src && (
                    <p role="status" className="p-4 text-sm text-muted-foreground">
                        {token.isError ? PAGES_TEXT.preview.unavailable : PAGES_TEXT.preview.loading}
                    </p>
                )}
                {src && width > 0 && (
                    <iframe
                        ref={frame}
                        key={src}
                        src={src}
                        title={PAGES_TEXT.preview.frameTitle}
                        onLoad={() => notify('frameLoaded')}
                        className="absolute top-0 left-1/2 origin-top border-0 bg-white"
                        style={{
                            width: deviceWidth,
                            height: `${100 / scale}%`,
                            transform: `translateX(-50%) scale(${scale})`,
                        }}
                    />
                )}
            </div>
            {onSelect && <p className="text-xs text-muted-foreground">{PAGES_TEXT.preview.clickHint}</p>}
        </section>
    );
};
