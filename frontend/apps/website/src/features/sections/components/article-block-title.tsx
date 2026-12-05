import type { ArticleBlock } from '../utils/section-readers';

const TITLE_CLASSES: Readonly<Record<ArticleBlock['style'], string>> = {
    paragraph: 'text-xl font-semibold mb-3',
    highlight: 'text-xl font-semibold mb-3',
    card: 'text-xl font-semibold mb-3 text-primary-800',
    quote: 'text-xl font-semibold mb-3',
    column: 'font-semibold text-lg mb-2',
    conclusion: 'text-2xl font-semibold mb-3 text-accent-800',
    image: 'text-xl font-semibold mb-3',
};

type ArticleBlockTitleProps = {
    style: ArticleBlock['style'];
    attributes: Partial<Record<string, string>>;
    children: string;
};

/** Card titles are H2 like in the original article; the smaller column titles H3. */
export const ArticleBlockTitle = ({ style, attributes, children }: ArticleBlockTitleProps) => {
    const Heading = style === 'column' ? 'h3' : 'h2';
    return (
        <Heading className={TITLE_CLASSES[style]} {...attributes}>
            {children}
        </Heading>
    );
};
