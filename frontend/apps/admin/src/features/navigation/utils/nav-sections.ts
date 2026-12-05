import type { Capability } from '@/lib/auth/roles';
import { NAVIGATION_TEXT } from './navigation-text';

/** The app's top-level routes. */
export type NavRoute =
    | '/'
    | '/pages'
    | '/blog'
    | '/globals/theme'
    | '/globals/organization'
    | '/globals'
    | '/media'
    | '/messages'
    | '/messages/templates'
    | '/languages'
    | '/redirects';

export type NavLinkSpec = {
    to: NavRoute;
    label: string;
    /** Matches only the exact path, so the dashboard is not active on every page. */
    exact?: boolean;
    /** The capability the route's own guard requires. Absent: every signed-in user sees it. */
    capability?: Capability;
};

export type NavSection = {
    id: 'overview' | 'website' | 'settings';
    heading?: string;
    links: NavLinkSpec[];
};

export const NAV_SECTIONS: readonly NavSection[] = [
    { id: 'overview', links: [{ to: '/', label: NAVIGATION_TEXT.overview, exact: true }] },
    {
        id: 'website',
        heading: NAVIGATION_TEXT.website,
        links: [
            { to: '/pages', label: NAVIGATION_TEXT.pages },
            { to: '/blog', label: NAVIGATION_TEXT.blog },
            { to: '/globals/theme', label: NAVIGATION_TEXT.theme },
            { to: '/globals/organization', label: NAVIGATION_TEXT.organization },
            { to: '/globals', label: NAVIGATION_TEXT.globals, exact: true },
            { to: '/media', label: NAVIGATION_TEXT.media },
            { to: '/messages', label: NAVIGATION_TEXT.messages, exact: true, capability: 'manageMessages' },
            { to: '/messages/templates', label: NAVIGATION_TEXT.emailTemplates, capability: 'manageMessages' },
        ],
    },
    {
        id: 'settings',
        heading: NAVIGATION_TEXT.settings,
        links: [
            { to: '/languages', label: NAVIGATION_TEXT.languages, capability: 'manageLanguages' },
            { to: '/redirects', label: NAVIGATION_TEXT.redirects, capability: 'manageRedirects' },
        ],
    },
];

/**
 * The sections the user may use: links behind a capability they lack are dropped, and so is a
 * section left with nothing in it.
 */
export const visibleSections = (
    can: (capability: Capability) => boolean,
    sections: readonly NavSection[] = NAV_SECTIONS,
): NavSection[] =>
    sections
        .map((section) => ({
            ...section,
            links: section.links.filter((link) => link.capability === undefined || can(link.capability)),
        }))
        .filter((section) => section.links.length > 0);
