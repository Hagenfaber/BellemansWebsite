import type { ContentModel } from '@/features/content-model/types';
import { findSectionType } from '@/features/content-model/utils';
import type { Issue, PageDocument } from '@/features/editor/types';
import { localizedPath, sectionValuesPath, validateValues } from '@/features/editor/utils';
import { PAGES_TEXT } from './pages-text';
import { slugProblem } from './slug';

type PageValidationContext = {
    model: ContentModel;
    defaultLanguage: string;
    isHome: boolean;
    languageCodes: readonly string[];
    /** Other pages' slugs per language. */
    takenSlugs: (language: string) => readonly string[];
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

        const message = context.isHome ? PAGES_TEXT.slug.home : PAGES_TEXT.slug[problem];
        return [
            { severity: 'error' as const, code: `slug.${problem}`, message, path: localizedPath(language, 'slug') },
        ];
    });

/** The admin's own checks of a page, with the API's paths: every section's values and every slug. */
export const validatePage = (document: PageDocument, context: PageValidationContext): Issue[] => [
    ...slugIssues(document, context),
    ...document.sections.flatMap((section, index) => {
        const type = findSectionType(context.model, section.type);
        const containerPath = sectionValuesPath(index);
        return type
            ? validateValues(type.fields, section.values, { containerPath, defaultLanguage: context.defaultLanguage })
            : [];
    }),
];
