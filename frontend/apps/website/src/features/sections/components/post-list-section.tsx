import { cn } from '@brickhouse/ui/utils';
import { useCmsAttributes } from '@/lib/preview/use-cms-attributes';
import { useSite } from '@/lib/site/site-context';
import type { SectionProps } from '../types';
import { readPostList } from '../utils/section-readers';
import { BACKGROUND_CLASSES, backgroundStyle, SECTION_TITLE_CLASSES } from '../utils/section-styles';
import { PostListCard } from './post-list-card';

/**
 * The posts of a blog (or, on any other page, of the whole site) as a card grid, newest first. The API resolves
 * the posts into the section; as the first section of the page its title is the page's H1.
 */
export const PostListSection = ({ section, position }: SectionProps) => {
    const list = readPostList(section.values);
    const cms = useCmsAttributes();
    const { site, globals } = useSite();
    const Heading = position === 0 ? 'h1' : 'h2';

    return (
        <section
            className={cn('py-20 px-4', BACKGROUND_CLASSES[list.background])}
            style={backgroundStyle(list.background, globals.patternImage)}
        >
            <div className="container mx-auto">
                {list.title && (
                    <Heading
                        className={cn(SECTION_TITLE_CLASSES, list.intro ? 'mb-6' : 'mb-12')}
                        {...cms.field('title')}
                    >
                        {list.title}
                    </Heading>
                )}
                {list.intro && (
                    <p className="text-lg text-center text-site-text mb-12 max-w-3xl mx-auto" {...cms.field('intro')}>
                        {list.intro}
                    </p>
                )}
                {list.posts.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {list.posts.map((post) => (
                            <PostListCard
                                key={post.id}
                                post={post}
                                language={site.language}
                                readMoreLabel={list.readMoreLabel}
                            />
                        ))}
                    </div>
                ) : (
                    <p className="text-lg text-center text-gray-500 max-w-3xl mx-auto" {...cms.field('emptyText')}>
                        {list.emptyText}
                    </p>
                )}
            </div>
        </section>
    );
};
