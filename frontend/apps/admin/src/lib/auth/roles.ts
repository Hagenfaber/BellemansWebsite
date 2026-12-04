/** The realm roles of the site's Keycloak realm, as the BFF session and the Admin API name them. */
export const ROLES = {
    editor: 'content-editor',
    admin: 'content-admin',
} as const;

export type Role = (typeof ROLES)[keyof typeof ROLES];

/**
 * What the UI offers, and the roles that unlock it. The Admin API enforces the same split: editors edit
 * pages, globals and media; admins also manage languages and redirects, delete pages and export. Hiding
 * a control is a courtesy to the user, never the control itself.
 */
export const CAPABILITY_ROLES = {
    editContent: [ROLES.editor, ROLES.admin],
    manageLanguages: [ROLES.admin],
    manageRedirects: [ROLES.admin],
    deletePages: [ROLES.admin],
    exportContent: [ROLES.admin],
    /** Contact form messages are sensitive: admins only. */
    manageMessages: [ROLES.admin],
} as const satisfies Record<string, readonly Role[]>;

export type Capability = keyof typeof CAPABILITY_ROLES;

export const hasCapability = (roles: readonly string[], capability: Capability): boolean => {
    const allowed: readonly string[] = CAPABILITY_ROLES[capability];
    return roles.some((role) => allowed.includes(role));
};
