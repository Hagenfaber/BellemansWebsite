export type TextPreview = {
    text: string;
    /** Whether the text was cut, so the UI can offer the full text. */
    truncated: boolean;
};

/** The first `maxLength` characters of a long text, ending in "…"; a short text unchanged. */
export const previewText = (text: string, maxLength: number): TextPreview => {
    if (text.length <= maxLength) {
        return { text, truncated: false };
    }

    return { text: `${text.slice(0, maxLength).trimEnd()}…`, truncated: true };
};
