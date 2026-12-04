import { CMS_ATTRIBUTES } from '@/lib/preview/preview-protocol';

/** Sends a protocol message to the admin that embeds the preview; nothing when the page is not framed. */
export const postToAdmin = (message: object, adminOrigin: string) => {
    if (window.parent === window) {
        return;
    }

    window.parent.postMessage(message, adminOrigin);
};

/** Scrolls to a section and outlines it; the outline moves when another section is focused. */
export const focusSection = (sectionId: string) => {
    const selector = `[${CMS_ATTRIBUTES.section}="${CSS.escape(sectionId)}"]`;
    const section = document.querySelector(selector);
    if (!section) {
        return;
    }

    for (const focused of document.querySelectorAll(`[${CMS_ATTRIBUTES.focused}]`)) {
        focused.removeAttribute(CMS_ATTRIBUTES.focused);
    }

    section.setAttribute(CMS_ATTRIBUTES.focused, 'true');
    section.scrollIntoView({ behavior: 'smooth', block: 'start' });
};
