import type { ContentModel } from '@/features/content-model/types';
import { findSectionType } from '@/features/content-model/utils';
import type { Issue, PageDocument } from '@/features/editor/types';
import { localizedPath, sectionValuesPath, validateValues } from '@/features/editor/utils';
import { PAGES_TEXT } from './pages-text';
import { EXCERPT_MAX_LENGTH } from './posts';
import { type SlugProblem, slugProblem } from './slug';

type PageValidationContext = {
    model: ContentModel;
    defaultLanguage: string;
    isHome: boolean;
    /** A post: its slug only has to differ from its sibling posts', and it needs a date. */
    isPost?: boolean;
    languageCodes: readonly string[];
    /** The slugs per language that this page's slug must differ from (other pages, or sibling posts). */
    takenSlugs: (language: string) => readonly string[];
};

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

const slugMessage = (problem: SlugProblem, context: PageValidationContext): string => {
    if (context.isHome) {
        return PAGES_TEXT.slug.home;
    }

    return problem === 'duplicate' && context.isPost ? PAGES_TEXT.slug.duplicatePost : PAGES_TEXT.slug[problem];
};

const slugIssues = (document: PageDocument, context: PageValidationContext): Issue[] =>
    Object.entries(document.localized).flatMap(([language, localized]) => {
        const problem = slugProblem(localized.slug, {
            isHome: context.isHome,
            languageCodes: context.languageCodes,
            takenSlugs: context.takenSlugs(language),
        });
        if (!problem) {
            return [];
        }

        return [
            {
                severity: 'error' as const,
                code: `slug.${problem}`,
                message: slugMessage(problem, context),
                path: localizedPath(language, 'slug'),
            },
        ];
    });

/** A post needs a date and keeps every excerpt within its maximum. */
const postIssues = (document: PageDocument): Issue[] => {
    const date: Issue[] = ISO_DATE.test(document.post?.date ?? '')
        ? []
        : [{ severity: 'error', code: 'post.dateRequired', message: PAGES_TEXT.post.dateRequired, path: 'post.date' }];
    const excerpts: Issue[] = Object.entries(document.localized)
        .filter(([, localized]) => (localized.excerpt ?? '').length > EXCERPT_MAX_LENGTH)
        .map(([language]) => ({
            severity: 'error',
            code: 'excerpt.tooLong',
            message: PAGES_TEXT.post.excerptTooLong,
            path: localizedPath(language, 'excerpt'),
        }));
    return [...date, ...excerpts];
};

/** The admin's own checks of a page, with the API's paths: every section's values and every slug. */
export const validatePage = (document: PageDocument, context: PageValidationContext): Issue[] => [
    ...slugIssues(document, context),
    ...(context.isPost ? postIssues(document) : []),
    ...document.sections.flatMap((section, index) => {
        const type = findSectionType(context.model, section.type);
        const containerPath = sectionValuesPath(index);
        return type
            ? validateValues(type.fields, section.values, { containerPath, defaultLanguage: context.defaultLanguage })
            : [];
    }),
];
