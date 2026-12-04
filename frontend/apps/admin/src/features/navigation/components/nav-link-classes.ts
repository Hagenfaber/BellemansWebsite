import { cn } from '@brickhouse/ui/utils';

/** Where the navigation is drawn: the light sidebar, or the dark-green mobile sheet. */
export type NavTone = 'light' | 'dark';

const BASE =
    'flex items-center justify-between gap-2 rounded-md px-3 py-2 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';

const TONES: Record<NavTone, string> = {
    light: 'text-primary/80 hover:bg-primary/5 hover:text-primary data-[status=active]:bg-primary data-[status=active]:font-medium data-[status=active]:text-primary-foreground',
    dark: 'text-primary-foreground/85 hover:bg-white/10 hover:text-primary-foreground focus-visible:ring-accent data-[status=active]:bg-accent data-[status=active]:font-medium data-[status=active]:text-primary',
};

/** A navigation link's classes; TanStack Router marks the current one with `data-status="active"`. */
export const navLinkClasses = (tone: NavTone): string => cn(BASE, TONES[tone]);

export const NAV_HEADING_CLASSES: Record<NavTone, string> = {
    light: 'px-3 pt-4 pb-1 text-xs font-semibold uppercase tracking-wide text-primary/60',
    dark: 'px-3 pt-4 pb-1 text-xs font-semibold uppercase tracking-wide text-primary-foreground/60',
};
