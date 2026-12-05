import type { Capability } from '@/lib/auth/roles';
import type { ActivityEntry } from '../types';
import { normalizeActivityCode } from './activity-action';
import { ACTIVITY_TEXT } from './activity-text';

/** Where an entry's target opens; typed as the router's own paths, so a renamed route fails to compile. */
export type ActivityLink =
    | { to: '/pages/$pageId'; pageId: string }
    | { to: '/pages' | '/globals' | '/media' | '/redirects' | '/messages' | '/messages/templates' };

export type ActivityTarget = {
    label: string;
    /** Absent when there is nothing to open, or the user may not open it. */
    link: ActivityLink | undefined;
};

type Can = (capability: Capability) => boolean;

type TargetResolver = (entry: ActivityEntry, label: string, can: Can) => ActivityTarget;

const DELETED_PAGE = normalizeActivityCode('page.deleted');

/** A page opens in the builder, unless it was deleted; the page order (no id) opens the overview. */
const pageTarget: TargetResolver = (entry, label) => {
    if (!entry.targetId) {
        return { label: ACTIVITY_TEXT.targets.allPages, link: { to: '/pages' } };
    }

    if (normalizeActivityCode(entry.action) === DELETED_PAGE) {
        return { label, link: undefined };
    }

    return { label, link: { to: '/pages/$pageId', pageId: entry.targetId } };
};

/** A target whose page only some roles may open; the others see the label without a link. */
const guardedTarget =
    (to: '/redirects' | '/messages' | '/messages/templates', capability: Capability): TargetResolver =>
    (_entry, label, can) => ({ label, link: can(capability) ? { to } : undefined });

const RESOLVERS: ReadonlyMap<string, TargetResolver> = new Map<string, TargetResolver>([
    ['page', pageTarget],
    ['globals', () => ({ label: ACTIVITY_TEXT.targets.globals, link: { to: '/globals' } })],
    ['media', (_entry, label) => ({ label, link: { to: '/media' } })],
    ['redirect', guardedTarget('/redirects', 'manageRedirects')],
    ['contactrequest', guardedTarget('/messages', 'manageMessages')],
    ['contact', guardedTarget('/messages', 'manageMessages')],
    ['contactemail', guardedTarget('/messages/templates', 'manageMessages')],
    ['contactemailtemplate', guardedTarget('/messages/templates', 'manageMessages')],
]);

/** What an entry is about, and where to open it, for a user with these capabilities. */
export const activityTarget = (entry: ActivityEntry, can: Can): ActivityTarget => {
    const label = entry.targetLabel.trim() || ACTIVITY_TEXT.targets.untitled;
    const resolve = RESOLVERS.get(normalizeActivityCode(entry.targetType));
    if (!resolve) {
        return { label, link: undefined };
    }

    return resolve(entry, label, can);
};
