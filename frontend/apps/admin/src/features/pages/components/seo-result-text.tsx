import { PAGES_TEXT } from '../utils/pages-text';
import { parseResultText } from '../utils/seo-result-text';

type SeoResultTextProps = {
    /** A Yoast message: text with `<a href='https://yoa.st/…'>` links to its explanations. */
    html: string;
};

/** A Yoast message as React text and links only; anything else in its HTML is dropped. */
export const SeoResultText = ({ html }: SeoResultTextProps) => (
    <span>
        {parseResultText(html).map((part, index) =>
            part.kind === 'link' ? (
                <a
                    key={index}
                    href={part.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline underline-offset-2 hover:text-primary"
                >
                    {part.text}
                    <span className="sr-only"> {PAGES_TEXT.analysis.opensInNewTab}</span>
                </a>
            ) : (
                <span key={index}>{part.text}</span>
            ),
        )}
    </span>
);
