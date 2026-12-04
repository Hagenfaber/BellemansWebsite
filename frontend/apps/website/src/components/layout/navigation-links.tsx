import type { MouseEventHandler } from 'react';
import { useSite } from '@/lib/site/site-context';
import { NavItem } from './nav-item';

type NavigationLinksProps = {
    onNavigate?: MouseEventHandler<HTMLAnchorElement>;
};

/** The site menu from the CMS (pages shown in navigation, in page order), shared by header, sheet and footer. */
export const NavigationLinks = ({ onNavigate }: NavigationLinksProps) => {
    const { site } = useSite();

    return site.navigation.map((item) => (
        <NavItem key={item.pageId} href={item.href} onClick={onNavigate}>
            {item.label}
        </NavItem>
    ));
};
