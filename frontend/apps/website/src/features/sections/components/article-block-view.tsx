import type { Components } from 'react-markdown';
import { RichText } from '@/components/content';
import { ResponsiveImage } from '@/components/media/responsive-image';
import { IMAGE_SIZES, type ImageSizes } from '@/lib/media/responsive-image';
import { useCmsAttributes } from '@/lib/preview/use-cms-attributes';
import type { ArticleBlock } from '../utils/section-readers';
import { ArticleBlockTitle } from './article-block-title';
import { MediumWeight } from './medium-weight';

/** In the green introduction, **bold** is a medium weight, as in the original wiki design. */
const HIGHLIGHT_COMPONENTS: Components = { strong: MediumWeight };

type ArticleBlockViewProps = {
    block: ArticleBlock;
};

const ARTICLE_IMAGE_SIZES = IMAGE_SIZES.article;
/** A column block is half the article from md up. */
const COLUMN_IMAGE_SIZES = IMAGE_SIZES.half;

/**
 * One article block in the look its style asks for; the body is Markdown, one `<p>` per paragraph. An image
 * block is a figure with an optional caption; a framed block shows its image, when it has one, on top.
 */
export const ArticleBlockView = ({ block }: ArticleBlockViewProps) => {
    const cms = useCmsAttributes();
    const boxImage = (sizes: ImageSizes) =>
        block.image && (
            <ResponsiveImage
                image={block.image}
                sizes={sizes}
                className="w-full rounded-md mb-4 not-prose"
                cmsAttributes={cms.field('image')}
            />
        );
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
                    {boxImage(ARTICLE_IMAGE_SIZES)}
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
                    {boxImage(COLUMN_IMAGE_SIZES)}
                    {title}
                    <div {...cms.field('body')}>
                        <RichText text={block.body} />
                    </div>
                </div>
            );
        case 'conclusion':
            return (
                <div className="bg-site-surface p-5 rounded-lg mt-8 border border-accent-200" {...cms.item(block.id)}>
                    {boxImage(ARTICLE_IMAGE_SIZES)}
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
        case 'image':
            if (!block.image) {
                return null;
            }

            return (
                <figure className="my-8 not-prose" {...cms.item(block.id)}>
                    <ResponsiveImage
                        image={block.image}
                        sizes={ARTICLE_IMAGE_SIZES}
                        className="mx-auto max-h-[36rem] rounded-lg shadow-sm"
                        cmsAttributes={cms.field('image')}
                    />
                    {block.caption && (
                        <figcaption
                            className="mt-2 text-center text-sm text-primary-700 italic"
                            {...cms.field('caption')}
                        >
                            {block.caption}
                        </figcaption>
                    )}
                </figure>
            );
        default:
            return block.style satisfies never;
    }
};
