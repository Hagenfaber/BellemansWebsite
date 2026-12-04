import { ApiError, HTTP_STATUS } from '@/lib/api/api-error';
import { APP_TEXT } from '@/lib/ui-text';
import type { Issue } from '../types';
import { localizeIssues } from './localize-issues';

/** What a draft save came to, in the terms the autosave machine needs. */
export type SaveOutcome =
    | { kind: 'saved'; revision: number; issues: Issue[] }
    | { kind: 'conflict' }
    | { kind: 'failed'; message: string; issues: Issue[] };

const asIssues = (value: unknown): Issue[] =>
    Array.isArray(value)
        ? value.filter(
              (issue): issue is Issue =>
                  typeof issue === 'object' && issue !== null && typeof (issue as Issue).path === 'string',
          )
        : [];

/** A refused or failed save: 409 is a conflict; a 400 brings its issues; anything else is a plain failure. */
export const failedSaveOutcome = (error: unknown): SaveOutcome => {
    if (error instanceof ApiError && error.status === HTTP_STATUS.conflict) {
        return { kind: 'conflict' };
    }

    if (error instanceof ApiError && error.status === HTTP_STATUS.badRequest) {
        return { kind: 'failed', message: error.message, issues: localizeIssues(asIssues(error.problem?.issues)) };
    }

    const message = error instanceof Error ? error.message : APP_TEXT.errors.saveFailed;
    return { kind: 'failed', message, issues: [] };
};

/** Runs a save and turns its result or error into an outcome; it never throws. */
export const runSave = async (save: () => Promise<{ revision: number; issues: Issue[] }>): Promise<SaveOutcome> => {
    try {
        const result = await save();
        return { kind: 'saved', revision: result.revision, issues: localizeIssues(result.issues) };
    } catch (error) {
        return failedSaveOutcome(error);
    }
};

/** The localised issues of a refused publish (400); none for other failures. */
export const issuesFromError = (error: unknown): Issue[] =>
    error instanceof ApiError ? localizeIssues(asIssues(error.problem?.issues)) : [];
