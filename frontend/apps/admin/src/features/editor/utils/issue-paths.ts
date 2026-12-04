import type { Issue } from '../types';

/** The path of a section's values: `sections[2].values`. */
export const sectionValuesPath = (sectionIndex: number): string => `sections[${sectionIndex}].values`;

/** The globals' values: `values`. */
export const GLOBALS_VALUES_PATH = 'values';

/** A list item's values inside a values object: `….items[0].values`. */
export const itemValuesPath = (containerPath: string, listField: string, itemIndex: number): string =>
    `${containerPath}.${listField}[${itemIndex}].values`;

/** A field, optionally in one language: `….title` or `….title.nl`. */
export const fieldPath = (containerPath: string, field: string, language?: string): string =>
    language === undefined ? `${containerPath}.${field}` : `${containerPath}.${field}.${language}`;

export const localizedPath = (language: string, key: string): string => `localized.${language}.${key}`;

/** Issues at `path` or inside it (`path.nl`, `path[0]…`). */
export const issuesAt = (issues: readonly Issue[], path: string): Issue[] =>
    issues.filter(
        (issue) => issue.path === path || issue.path.startsWith(`${path}.`) || issue.path.startsWith(`${path}[`),
    );

/** Issues exactly at `path`, not inside it: e.g. a list's own minimum, not its items' findings. */
export const issuesExactlyAt = (issues: readonly Issue[], path: string): Issue[] =>
    issues.filter((issue) => issue.path === path);

export const hasErrors = (issues: readonly Issue[]): boolean => issues.some((issue) => issue.severity === 'error');
