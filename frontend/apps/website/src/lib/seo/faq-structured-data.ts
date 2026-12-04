export type FaqEntry = { question: string; answer: string };

/** Markdown answer → plain text for JSON-LD: links keep their label, emphasis and list markers are dropped. */
export const markdownToPlainText = (markdown: string): string =>
    markdown
        .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
        .replace(/(\*\*|__|\*|_|`)/g, '')
        .replace(/^\s*(?:[-+]|\d+\.)\s+/gm, '')
        .replace(/\s*\n\s*/g, ' ')
        .trim();

/**
 * FAQPage JSON-LD for every question answered on the page (all FAQ sections together), so search engines can
 * show them as rich results. Undefined when the page has no complete question.
 */
export const buildFaqStructuredData = (entries: readonly FaqEntry[]) => {
    const complete = entries.filter((entry) => entry.question.trim() && entry.answer.trim());
    if (complete.length === 0) {
        return undefined;
    }

    return {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: complete.map((entry) => ({
            '@type': 'Question',
            name: entry.question.trim(),
            acceptedAnswer: { '@type': 'Answer', text: markdownToPlainText(entry.answer) },
        })),
    };
};
