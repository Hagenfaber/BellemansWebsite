import { describe, expect, it } from 'vitest';
import type { Issue } from '@/features/editor/types';
import { isPublishBlocking, mergeIssues } from './publish-blocking';

const issue = (severity: Issue['severity'], code: string, path = 'p'): Issue => ({
    severity,
    code,
    message: code,
    path,
});

describe('isPublishBlocking', () => {
    it('blocks on errors and on incomplete content, not on other warnings', () => {
        expect(isPublishBlocking(issue('error', 'value.tooLong'))).toBe(true);
        expect(isPublishBlocking(issue('warning', 'value.required'))).toBe(true);
        expect(isPublishBlocking(issue('warning', 'required'))).toBe(true);
        expect(isPublishBlocking(issue('warning', 'list.tooFew'))).toBe(true);
        expect(isPublishBlocking(issue('warning', 'link.pageNotFound'))).toBe(true);
        expect(isPublishBlocking(issue('warning', 'missingAlt'))).toBe(false);
        expect(isPublishBlocking(issue('warning', 'language.unknown'))).toBe(false);
    });
});

describe('mergeIssues', () => {
    it("keeps the admin's live findings and adds the server's for other values only", () => {
        const merged = mergeIssues(
            [issue('warning', 'value.required', 'a'), issue('error', 'media.notFound', 'b')],
            [issue('warning', 'required', 'a')],
        );

        expect(merged.map((found) => `${found.code}@${found.path}`)).toEqual(['required@a', 'media.notFound@b']);
    });
});
