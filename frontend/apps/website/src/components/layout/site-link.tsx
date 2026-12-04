import { Link } from '@tanstack/react-router';
import type { AnchorHTMLAttributes, PropsWithChildren } from 'react';
import { toSplat } from '@/lib/site/paths';
import { useSite } from '@/lib/site/site-context';

/** Only the exact page counts as current: `/` must not be active on every page. */
const EXACT_MATCH = { exact: true, includeSearch: false };

type SiteLinkProps = PropsWithChildren<
    Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> & {
        /** A site path from the API (`/en/over`) or, when external, any URL. */
        href: string;
        external?: boolean;
    }
>;

/**
 * A link to a page of the site: client-side navigation through the catch-all route, kept inside the
 * preview (with its token) when the site renders a draft; external URLs stay plain anchors.
 */
export const SiteLink = ({ href, external = false, children, ...anchorProps }: SiteLinkProps) => {
    const { preview } = useSite();
    if (external) {
        return (
            <a href={href} {...anchorProps}>
                {children}
            </a>
        );
    }

    if (preview) {
        return (
            <Link to="/preview" search={{ token: preview.token, path: href }} {...anchorProps}>
                {children}
            </Link>
        );
    }

    return (
        <Link to="/$" params={{ _splat: toSplat(href) }} activeOptions={EXACT_MATCH} {...anchorProps}>
            {children}
        </Link>
    );
};
