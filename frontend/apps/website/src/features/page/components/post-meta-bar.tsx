import { ArrowLeftIcon } from '@radix-ui/react-icons';
import { SiteLink } from '@/components/layout';
import { formatPostDate, type PostMeta } from '@/lib/blog/posts';
import { useSite } from '@/lib/site/site-context';

type PostMetaBarProps = {
    post: PostMeta;
};

/** Above a post's sections: back to its blog, the publication date and, when the site names one, the author. */
export const PostMetaBar = ({ post }: PostMetaBarProps) => {
    const { site, globals } = useSite();
    const author = globals.person?.name;

    return (
        <div className="bg-white">
            <div className="mx-auto max-w-4xl px-4 pt-10 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between text-sm text-gray-600">
                {post.blog.path && (
                    <SiteLink
                        href={post.blog.path}
                        className="inline-flex items-center font-semibold text-site-primary underline-offset-4 hover:underline"
                    >
                        <ArrowLeftIcon className="mr-2" />
                        {globals.blogBackLabel || post.blog.title}
                    </SiteLink>
                )}
                {post.date && (
                    <p>
                        {globals.blogPublishedLabel && `${globals.blogPublishedLabel} `}
                        <time dateTime={post.date} className="font-medium text-site-text">
                            {formatPostDate(post.date, site.language)}
                        </time>
                        {author && (
                            <>
                                {globals.blogByLabel ? ` ${globals.blogByLabel} ` : ' · '}
                                <span className="font-medium text-site-text">{author}</span>
                            </>
                        )}
                    </p>
                )}
            </div>
        </div>
    );
};
