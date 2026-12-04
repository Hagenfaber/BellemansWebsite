import type { PropsWithChildren } from 'react';
import Markdown, { type Components } from 'react-markdown';

/** CommonMark the editors may use: paragraphs, emphasis, links, line breaks and lists. Raw HTML is dropped. */
const ALLOWED_ELEMENTS = ['p', 'em', 'strong', 'a', 'br', 'ul', 'ol', 'li'];

const BulletList = ({ children }: PropsWithChildren) => <ul className="list-disc pl-6 space-y-1">{children}</ul>;

const NumberedList = ({ children }: PropsWithChildren) => <ol className="list-decimal pl-6 space-y-1">{children}</ol>;

const TextLink = ({ children, href }: PropsWithChildren<{ href?: string }>) => (
    <a href={href} className="underline underline-offset-2 hover:text-site-accent">
        {children}
    </a>
);

type RichTextProps = {
    text: string;
    /** Classes of every paragraph, so a section keeps its typography. */
    paragraphClassName?: string;
    /** Overrides for single elements, e.g. render `strong` with a lighter weight. */
    components?: Components;
};

/** Renders a `markdown` field: one `<p>` per paragraph (blank line), plus emphasis, links and lists. */
export const RichText = ({ text, paragraphClassName, components }: RichTextProps) => (
    <Markdown
        allowedElements={ALLOWED_ELEMENTS}
        unwrapDisallowed
        skipHtml
        components={{
            p: ({ children }) => <p className={paragraphClassName}>{children}</p>,
            ul: BulletList,
            ol: NumberedList,
            a: TextLink,
            ...components,
        }}
    >
        {text}
    </Markdown>
);
