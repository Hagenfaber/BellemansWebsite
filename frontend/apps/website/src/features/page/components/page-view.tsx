import { SiteLayout } from '@/components/layout';
import { PageSections } from '@/features/sections/components';
import type { PageData } from '@/lib/site/page-data';
import { type PreviewSettings, SiteProvider } from '@/lib/site/site-context';

type PageViewProps = {
    data: PageData;
    preview?: PreviewSettings;
};

/** A resolved page in its site chrome; the same view renders the live site and the draft preview. */
export const PageView = ({ data, preview }: PageViewProps) => (
    <SiteProvider site={data.site} page={data.page} preview={preview}>
        <SiteLayout>
            <PageSections sections={data.page.sections} />
        </SiteLayout>
    </SiteProvider>
);
