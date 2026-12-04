import { describe, expect, it } from 'vitest';
import { fixtureContentModel } from '@/features/content-model/utils';
import { collectTranslationJobs, jobsOfFormat, toValueChanges } from './translation-jobs';

const model = fixtureContentModel();
const heroFields = model.sectionTypes[0]?.fields ?? [];
const cardFields = model.sectionTypes[1]?.fields ?? [];
const languages = { source: 'nl', target: 'en' };

describe('collectTranslationJobs', () => {
    const values = {
        title: { nl: 'Mentale kracht', en: 'Mental strength' },
        body: { nl: '**Vet** en *cursief*' },
        image: { nl: { mediaId: 'm1', alt: 'Een loper' } },
        button: { nl: { label: 'Contact', target: { kind: 'page', pageId: 'p2' } } },
        layout: 'split',
    };

    it('finds the translatable values that are empty in the target language', () => {
        const jobs = collectTranslationJobs(heroFields, values, { sectionId: 's1' }, languages);

        expect(jobs.map((job) => [job.field.name, job.format, job.source])).toEqual([
            ['body', 'markdown', '**Vet** en *cursief*'],
            ['image', 'text', 'Een loper'],
            ['button', 'text', 'Contact'],
        ]);
    });

    it('keeps the image and the link target, translating only alt and label', () => {
        const jobs = collectTranslationJobs(heroFields, values, { sectionId: 's1' }, languages);
        const changes = toValueChanges(jobs, ['**Bold** and *italic*', 'A runner', 'Contact us'], 'en');

        expect(changes.map((change) => change.value)).toEqual([
            '**Bold** and *italic*',
            { mediaId: 'm1', alt: 'A runner' },
            { label: 'Contact us', target: { kind: 'page', pageId: 'p2' } },
        ]);
        expect(changes.every((change) => change.language === 'en')).toBe(true);
    });

    it('walks list items with their item path, and skips raw values', () => {
        const jobs = collectTranslationJobs(
            cardFields,
            { items: [{ id: 'a', values: { title: { nl: 'Focus' }, icon: 'zap' } }] },
            { sectionId: 's2' },
            languages,
        );

        expect(jobs).toHaveLength(1);
        expect(jobs[0]?.path).toEqual({ sectionId: 's2', item: { listField: 'items', itemId: 'a' } });
    });

    it('splits jobs by format for the translation requests, remembering their positions', () => {
        const jobs = collectTranslationJobs(heroFields, values, { sectionId: 's1' }, languages);

        expect(jobsOfFormat(jobs, 'markdown').map(({ index }) => index)).toEqual([0]);
        expect(jobsOfFormat(jobs, 'text').map(({ index }) => index)).toEqual([1, 2]);
    });
});
