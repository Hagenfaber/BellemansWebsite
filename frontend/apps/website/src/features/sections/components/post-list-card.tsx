import { ArrowRightIcon } from '@radix-ui/react-icons';
import { SiteLink } from '@/components/layout';
import { ResponsiveImage } from '@/components/media';
import { formatPostDate, type ListedPost } from '@/lib/blog/posts';
import { IMAGE_SIZES } from '@/lib/media/responsive-image';

type PostListCardProps = {
    post: ListedPost;
    language: string;
    readMoreLabel: string;
};

/** One post on the blog list: cover, date, title, teaser and a read-more cue; the whole card is one link. */
export const PostListCard = ({ post, language, readMoreLabel }: PostListCardProps) => (
    <article className="group bg-white rounded-lg shadow-md overflow-hidden flex flex-col transition duration-300 hover:shadow-xl">
        <SiteLink href={post.path} className="flex flex-col flex-1">
            {post.coverImage ? (
                <ResponsiveImage
                    image={post.coverImage}
                    sizes={IMAGE_SIZES.third}
                    className="w-full h-auto aspect-[16/10]! object-cover"
                />
            ) : (
                <div aria-hidden="true" className="w-full aspect-[16/10] bg-site-surface" />
            )}
            <div className="flex flex-col flex-1 p-6 text-site-text">
                {post.date && (
                    <time dateTime={post.date} className="text-sm text-gray-500 mb-2">
                        {formatPostDate(post.date, language)}
                    </time>
                )}
                <h3 className="text-xl font-semibold mb-3 underline-offset-4 group-hover:underline">{post.title}</h3>
                {post.excerpt && <p className="mb-6">{post.excerpt}</p>}
                {readMoreLabel && (
                    <span className="mt-auto inline-flex items-center font-semibold text-site-primary">
                        {readMoreLabel}
                        <ArrowRightIcon className="ml-2 transition-transform group-hover:translate-x-1" />
                    </span>
                )}
            </div>
        </SiteLink>
    </article>
);
