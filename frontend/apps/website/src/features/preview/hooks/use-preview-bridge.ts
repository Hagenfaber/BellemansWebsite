import { useNavigate, useRouter } from '@tanstack/react-router';
import { useEffect } from 'react';
import type { Alternate } from '@/lib/api/types';
import {
    type AdminMessage,
    findSelectTarget,
    PREVIEW_MESSAGES,
    parseAdminMessage,
    readyMessage,
    selectMessage,
} from '@/lib/preview/preview-protocol';
import { pathForLanguage } from '@/lib/site/language-links';
import { focusSection, postToAdmin } from '../utils/preview-dom';

type PreviewBridgeOptions = {
    adminOrigin: string;
    token: string;
    path: string;
    defaultLanguage: string | undefined;
    alternates: readonly Alternate[];
};

/** Tells the admin the preview is ready for a path; again after every navigation inside the preview. */
const useReadyMessage = (adminOrigin: string, path: string) => {
    useEffect(() => {
        postToAdmin(readyMessage(path), adminOrigin);
    }, [adminOrigin, path]);
};

/** A click inside a section selects that section (and field and item) in the admin instead of following links. */
const useClickToEdit = (adminOrigin: string) => {
    useEffect(() => {
        const onClick = (event: MouseEvent) => {
            const target = event.target instanceof Element ? findSelectTarget(event.target) : undefined;
            if (!target) {
                return;
            }

            event.preventDefault();
            event.stopPropagation();
            postToAdmin(selectMessage(target), adminOrigin);
        };

        document.addEventListener('click', onClick, true);
        return () => document.removeEventListener('click', onClick, true);
    }, [adminOrigin]);
};

/** Reacts to the admin: re-fetch the draft, focus a section, or switch the previewed language. */
const useAdminMessages = (options: PreviewBridgeOptions) => {
    const router = useRouter();
    const navigate = useNavigate();
    const { adminOrigin, token, defaultLanguage, alternates } = options;

    useEffect(() => {
        const handle = (message: AdminMessage) => {
            if (message.type === PREVIEW_MESSAGES.refresh) {
                router.invalidate();
                return;
            }

            if (message.type === PREVIEW_MESSAGES.focus) {
                focusSection(message.sectionId);
                return;
            }

            const path = pathForLanguage(message.language, defaultLanguage ?? message.language, alternates);
            navigate({ to: '/preview', search: { token, path } });
        };

        const onMessage = (event: MessageEvent) => {
            const message = parseAdminMessage(event, adminOrigin);
            if (message) {
                handle(message);
            }
        };

        window.addEventListener('message', onMessage);
        return () => window.removeEventListener('message', onMessage);
    }, [router, navigate, adminOrigin, token, defaultLanguage, alternates]);
};

/** The preview's side of the admin postMessage protocol (CONTRACT-v2); origin-checked both ways. */
export const usePreviewBridge = (options: PreviewBridgeOptions) => {
    useReadyMessage(options.adminOrigin, options.path);
    useClickToEdit(options.adminOrigin);
    useAdminMessages(options);
};
