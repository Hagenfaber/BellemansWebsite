import { ROLES } from '@/lib/auth/roles';
import { NAVIGATION_TEXT } from './navigation-text';

/** The user's strongest role, in Dutch, for the header. */
export const roleLabel = (roles: readonly string[]): string => {
    if (roles.includes(ROLES.admin)) {
        return NAVIGATION_TEXT.roles.admin;
    }

    if (roles.includes(ROLES.editor)) {
        return NAVIGATION_TEXT.roles.editor;
    }

    return NAVIGATION_TEXT.roles.none;
};
