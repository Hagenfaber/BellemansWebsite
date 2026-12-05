import type { Question } from 'schema-dts';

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
 * Every question answered on the page (all FAQ sections together) as schema.org Questions; the page node
 * becomes an FAQPage with these as its main entity, so search engines can show them as rich results.
 * Incomplete questions are left out.
 */
export const buildFaqQuestions = (entries: readonly FaqEntry[]): Question[] =>
    entries
        .filter((entry) => entry.question.trim() && entry.answer.trim())
        .map((entry) => ({
            '@type': 'Question',
            name: entry.question.trim(),
            acceptedAnswer: { '@type': 'Answer', text: markdownToPlainText(entry.answer) },
        }));
