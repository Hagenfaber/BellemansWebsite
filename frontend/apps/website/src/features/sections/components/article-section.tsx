import { useCmsAttributes } from '@/lib/preview/use-cms-attributes';
import type { SectionProps } from '../types';
import { groupArticleRows } from '../utils/article-rows';
import { readArticle } from '../utils/section-readers';
import { ArticleBlockView } from './article-block-view';

/** A long read (the wiki): a framed title block, then the blocks; consecutive column blocks share a row. */
export const ArticleSection = ({ section }: SectionProps) => {
    const article = readArticle(section.values);
    const cms = useCmsAttributes();

    return (
        <div className={'bg-white'}>
            <div className="mx-auto px-4 py-12 max-w-4xl">
                <div className="border-site-text border-2 text-site-text p-6 rounded-lg shadow-sm mb-8">
                    <h1
                        className="text-4xl font-bold mb-2 text-primary-900 border-b border-site-text pb-2"
                        {...cms.field('title')}
                    >
                        {article.title}
                    </h1>
                    {article.subtitle && (
                        <p className="text-primary-700 italic" {...cms.field('subtitle')}>
                            {article.subtitle}
                        </p>
                    )}
                </div>

                <div className="prose prose-lg max-w-none text-gray-800 space-y-6">
                    {groupArticleRows(article.blocks).map((row) => {
                        if (row.kind === 'block') {
                            return <ArticleBlockView key={row.block.id} block={row.block} />;
                        }

                        return (
                            <div key={row.id} className="grid grid-cols-1 md:grid-cols-2 gap-4 my-8">
                                {row.blocks.map((block) => (
                                    <ArticleBlockView key={block.id} block={block} />
                                ))}
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};
