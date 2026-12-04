import type { Components } from 'react-markdown';
import { RichText } from '@/components/content';
import { useCmsAttributes } from '@/lib/preview/use-cms-attributes';
import type { ArticleBlock } from '../utils/section-readers';
import { ArticleBlockTitle } from './article-block-title';
import { MediumWeight } from './medium-weight';

/** In the green introduction, **bold** is a medium weight, as in the original wiki design. */
const HIGHLIGHT_COMPONENTS: Components = { strong: MediumWeight };

type ArticleBlockViewProps = {
    block: ArticleBlock;
};

/** One article block in the look its style asks for; the body is Markdown, one `<p>` per paragraph. */
export const ArticleBlockView = ({ block }: ArticleBlockViewProps) => {
    const cms = useCmsAttributes();
    const title = block.title && (
        <ArticleBlockTitle style={block.style} attributes={cms.field('title')}>
            {block.title}
        </ArticleBlockTitle>
    );

    switch (block.style) {
        case 'highlight':
            return (
                <div {...cms.item(block.id)} {...cms.field('body')}>
                    <RichText
                        text={block.body}
                        components={HIGHLIGHT_COMPONENTS}
                        paragraphClassName="bg-site-accent/[33.333%] p-4 rounded-md border-l-4 border-site-accent"
                    />
                </div>
            );
        case 'card':
            return (
                <div
                    className="bg-site-surface p-5 rounded-lg shadow-md border border-primary-100"
                    {...cms.item(block.id)}
                >
                    {title}
                    <div {...cms.field('body')}>
                        <RichText text={block.body} />
                    </div>
                </div>
            );
        case 'quote':
            return (
                <blockquote
                    className="border-l-4 bg-site-accent/[33.333%] p-4 rounded-md border-site-accent pl-4 italic"
                    {...cms.item(block.id)}
                    {...cms.field('body')}
                >
                    <RichText text={block.body} />
                </blockquote>
            );
        case 'column':
            return (
                <div className="bg-site-surface p-4 rounded-md border border-primary-200" {...cms.item(block.id)}>
                    {title}
                    <div {...cms.field('body')}>
                        <RichText text={block.body} />
                    </div>
                </div>
            );
        case 'conclusion':
            return (
                <div className="bg-site-surface p-5 rounded-lg mt-8 border border-accent-200" {...cms.item(block.id)}>
                    {title}
                    <div {...cms.field('body')}>
                        <RichText text={block.body} paragraphClassName="text-accent-900" />
                    </div>
                </div>
            );
        case 'paragraph':
            return (
                <div className="space-y-6" {...cms.item(block.id)} {...cms.field('body')}>
                    <RichText text={block.body} />
                </div>
            );
        default:
            return block.style satisfies never;
    }
};
