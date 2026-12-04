import { describe, expect, it } from 'vitest';
import type { Issue } from '../types';
import { localizeIssues } from './localize-issues';

describe('localizeIssues', () => {
    it('gives known codes Dutch text, keeps unknown ones, and normalises the severity', () => {
        const issues = [
            { severity: 'Error', code: 'slug.duplicate', message: 'Slug taken.', path: 'localized.en.slug' },
            { severity: 'warning', code: 'something.new', message: 'New check.', path: 'sections[0]' },
        ] as unknown as Issue[];

        expect(localizeIssues(issues)).toEqual([
            {
                severity: 'error',
                code: 'slug.duplicate',
                message: 'Een andere pagina gebruikt deze slug al in deze taal.',
                path: 'localized.en.slug',
            },
            { severity: 'warning', code: 'something.new', message: 'New check.', path: 'sections[0]' },
        ]);
    });
});
