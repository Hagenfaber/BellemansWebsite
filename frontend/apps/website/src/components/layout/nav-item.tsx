import { cn } from '@brickhouse/ui/utils';
import type { MouseEventHandler, PropsWithChildren } from 'react';
import { SiteLink } from './site-link';

type NavItemProps = PropsWithChildren<{
    href: string;
    className?: string;
    onClick?: MouseEventHandler<HTMLAnchorElement>;
}>;

export const NavItem = ({ children, href, className, onClick }: NavItemProps) => (
    <SiteLink href={href} onClick={onClick} className={cn('text-sm font-medium p-4 hover:text-site-accent', className)}>
        {children}
    </SiteLink>
);
