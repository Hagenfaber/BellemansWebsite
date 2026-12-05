/** A piece of an analysis message: plain text, or a link to Yoast's explanation. */
export type ResultTextPart = { kind: 'text'; text: string } | { kind: 'link'; text: string; href: string };

const NAMED_ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: '\u00a0' };

const decodeEntities = (text: string): string =>
    text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, entity: string) => {
        if (entity.startsWith('#')) {
            const hex = entity[1]?.toLowerCase() === 'x';
            const code = hex ? Number.parseInt(entity.slice(2), 16) : Number(entity.slice(1));
            return Number.isInteger(code) && code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : match;
        }

        return NAMED_ENTITIES[entity.toLowerCase()] ?? match;
    });

const TAG = /<\s*(\/)?\s*([a-z][a-z0-9]*)([^>]*)>/gi;
const HREF = /\bhref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/i;

/** The href of an opening `<a>` tag when it is an absolute `https` address, else undefined. */
const httpsHref = (attributes: string): string | undefined => {
    const match = HREF.exec(attributes);
    const href = decodeEntities(match?.[1] ?? match?.[2] ?? match?.[3] ?? '').trim();
    try {
        return new URL(href).protocol === 'https:' ? href : undefined;
    } catch {
        return undefined;
    }
};

const push = (parts: ResultTextPart[], part: ResultTextPart) => {
    if (part.text === '') {
        return;
    }

    const last = parts.at(-1);
    if (part.kind === 'text' && last?.kind === 'text') {
        last.text += part.text;
        return;
    }

    parts.push(part);
};

/**
 * An analysis message as text and links, never as HTML: `<a>` tags with an `https` address become
 * links, every other tag is dropped (its text stays), entities are decoded. Rendered as React text, so
 * nothing in the message can run or style anything.
 */
export const parseResultText = (html: string): ResultTextPart[] => {
    const parts: ResultTextPart[] = [];
    let link: { href: string; text: string } | undefined;
    let position = 0;
    const addText = (raw: string) => {
        const text = decodeEntities(raw);
        if (link) {
            link.text += text;
        } else {
            push(parts, { kind: 'text', text });
        }
    };
    const closeLink = () => {
        if (link) {
            push(parts, { kind: 'link', ...link });
            link = undefined;
        }
    };

    for (const match of html.matchAll(TAG)) {
        addText(html.slice(position, match.index));
        position = match.index + match[0].length;
        const [, closing, name = '', attributes = ''] = match;
        if (name.toLowerCase() !== 'a') {
            continue;
        }

        closeLink();
        const href = closing ? undefined : httpsHref(attributes);
        link = href ? { href, text: '' } : undefined;
    }

    addText(html.slice(position));
    closeLink();
    return parts;
};
