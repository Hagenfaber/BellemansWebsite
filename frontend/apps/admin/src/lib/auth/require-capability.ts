import { redirect } from '@tanstack/react-router';
import type { RouterContext } from '@/router-context';
import type { Capability } from './roles';

/**
 * A route guard for a page behind one capability, called from the route's `beforeLoad`. A user without
 * it is sent to the dashboard; the page's navigation entry is hidden from them too.
 */
export const requireCapability = (context: Pick<RouterContext, 'auth'>, capability: Capability): void => {
    if (context.auth?.can(capability)) {
        return;
    }

    throw redirect({ to: '/' });
};
