import { breadcrumbUrl } from '../utils/page-paths';
import { PAGES_TEXT } from '../utils/pages-text';
import { SEO_LIMITS, truncateForSnippet } from '../utils/seo-checks';

type SnippetPreviewProps = {
    siteUrl: string;
    path: string;
    title: string;
    description: string;
};

/** Roughly how Google lists the page: the URL as a breadcrumb, a blue title and a grey description. */
export const SnippetPreview = ({ siteUrl, path, title, description }: SnippetPreviewProps) => (
    <figure className="grid gap-1 rounded-lg border border-border bg-white p-4 font-[Arial,sans-serif]">
        <figcaption className="sr-only">{PAGES_TEXT.seo.snippet}</figcaption>
        <span className="text-xs text-[#202124]">{breadcrumbUrl(siteUrl, path)}</span>
        <span className="text-lg leading-snug text-[#1a0dab]">{truncateForSnippet(title, SEO_LIMITS.titleMax)}</span>
        <span className="text-sm leading-snug text-[#4d5156]">
            {truncateForSnippet(description, SEO_LIMITS.descriptionMax)}
        </span>
    </figure>
);
