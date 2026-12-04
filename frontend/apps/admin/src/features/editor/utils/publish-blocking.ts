import type { Issue } from '../types';

/** Incomplete content: fine in a draft, refused when publishing (the API's "incomplete" findings). */
const INCOMPLETE_SUFFIXES = ['required', 'tooFew', 'tooFewItems', 'targetMissing', 'pageNotFound'];

/** Whether a finding stops publishing: every error, and the warnings that mean "incomplete". */
export const isPublishBlocking = (issue: Issue): boolean => {
    if (issue.severity === 'error') {
        return true;
    }

    const suffix = issue.code.split('.').at(-1) ?? issue.code;
    return INCOMPLETE_SUFFIXES.includes(suffix);
};

/** Server findings plus the admin's own, without two messages for the same value. */
export const mergeIssues = (server: readonly Issue[], client: readonly Issue[]): Issue[] => {
    const clientPaths = new Set(client.map((issue) => issue.path));
    return [...client, ...server.filter((issue) => !clientPaths.has(issue.path))];
};
