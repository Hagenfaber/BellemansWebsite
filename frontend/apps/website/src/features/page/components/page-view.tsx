import { SiteLayout } from '@/components/layout';
import { PageSections } from '@/features/sections/components';
import { postMetaOf } from '@/lib/blog/posts';
import type { PageData } from '@/lib/site/page-data';
import { type PreviewSettings, SiteProvider } from '@/lib/site/site-context';
import { PostMetaBar } from './post-meta-bar';

type PageViewProps = {
    data: PageData;
    preview?: PreviewSettings;
};

/** A resolved page in its site chrome; the same view renders the live site and the draft preview. */
export const PageView = ({ data, preview }: PageViewProps) => {
    const post = postMetaOf(data.page);

    return (
        <SiteProvider site={data.site} page={data.page} preview={preview}>
            <SiteLayout>
                {post && <PostMetaBar post={post} />}
                <PageSections sections={data.page.sections} />
            </SiteLayout>
        </SiteProvider>
    );
};
