const ESCAPES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

/** Text made safe for HTML content and (double-quoted) attribute values. */
export const escapeHtml = (text: string): string => text.replace(/[&<>"']/g, (character) => ESCAPES[character] ?? '');

/** Addresses a link may point at in the analysed HTML: web, mail, phone, site-relative and in-page. */
const SAFE_HREF = /^(https?:\/\/|mailto:|tel:|\/|#)/i;

export const isSafeHref = (href: string): boolean => SAFE_HREF.test(href.trim());

const inline = (text: string): string =>
    escapeHtml(text)
        .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_match, label: string, href: string) => {
            const target = href.replace(/&amp;/g, '&');
            return isSafeHref(target) ? `<a href="${escapeHtml(target)}">${label}</a>` : label;
        })
        .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
        .replace(/__([^_]+)__/g, '<strong>$1</strong>')
        .replace(/\*([^*]+)\*/g, '<em>$1</em>');

const HEADING = /^(#{1,6})\s+(.*)$/;
const BULLET = /^\s*[-*+]\s+(.*)$/;
const NUMBERED = /^\s*\d+[.)]\s+(.*)$/;

const listHtml = (lines: string[], tag: 'ul' | 'ol', marker: RegExp): string =>
    `<${tag}>${lines.map((line) => `<li>${inline(line.replace(marker, '$1'))}</li>`).join('')}</${tag}>`;

const blockHtml = (block: string): string => {
    const lines = block.split('\n');
    const heading = lines.length === 1 ? HEADING.exec(lines[0] ?? '') : null;
    if (heading?.[1] && heading[2] !== undefined) {
        const level = heading[1].length;
        return `<h${level}>${inline(heading[2])}</h${level}>`;
    }

    if (lines.every((line) => BULLET.test(line))) {
        return listHtml(lines, 'ul', BULLET);
    }

    if (lines.every((line) => NUMBERED.test(line))) {
        return listHtml(lines, 'ol', NUMBERED);
    }

    return `<p>${lines.map(inline).join('<br>')}</p>`;
};

/**
 * Markdown as HTML, enough for a text analysis: headings, paragraphs, lists, bold, italics and links.
 * Everything is escaped first, so no markup from the text itself survives; only `https`, `mailto`, `tel`,
 * site-relative and in-page links are kept.
 */
export const markdownToHtml = (markdown: string): string =>
    markdown
        .replace(/\r\n?/g, '\n')
        .split(/\n\s*\n/)
        .map((block) => block.trim())
        .filter(Boolean)
        .map(blockHtml)
        .join('');

/** Plain text as a paragraph; line breaks stay line breaks. Empty text gives nothing. */
export const paragraphHtml = (text: string): string => {
    const trimmed = text.trim();
    return trimmed ? `<p>${trimmed.split(/\r?\n/).map(escapeHtml).join('<br>')}</p>` : '';
};
