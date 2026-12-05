import type { ContentModel } from '@/features/content-model/types';
import { findSectionType } from '@/features/content-model/utils';
import type { PageDocument, PageLocalized, Section } from '@/features/editor/types';
import { type DiffContext, type DocumentChange, diffValues, EDITOR_TEXT, inScope } from '@/features/editor/utils';
import { PAGES_TEXT } from './pages-text';

type LocalizedKey = keyof typeof PAGES_TEXT.diff.localized;

const LOCALIZED_KEYS = Object.keys(PAGES_TEXT.diff.localized) as LocalizedKey[];

const show = (value: unknown): string => {
    if (typeof value === 'boolean') {
        return value ? EDITOR_TEXT.diff.yes : EDITOR_TEXT.diff.no;
    }

    if (value && typeof value === 'object') {
        return EDITOR_TEXT.diff.image(String((value as { alt?: unknown }).alt ?? ''));
    }

    return value === undefined || value === null || value === '' ? EDITOR_TEXT.fields.emptyValue : String(value);
};

const same = (a: unknown, b: unknown) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);

/** A post's date and cover image; a first publication shows everything as new, like the rest. */
const postChanges = (before: PageDocument | null, after: PageDocument): DocumentChange[] => {
    if (!after.post && !before?.post) {
        return [];
    }

    const scope = PAGES_TEXT.diff.settings;
    const fields = [
        { label: PAGES_TEXT.diff.postDate, old: before?.post?.date, current: after.post?.date },
        { label: PAGES_TEXT.diff.coverImage, old: before?.post?.coverImage, current: after.post?.coverImage },
    ];
    return fields
        .filter((field) => !same(field.old, field.current))
        .map((field) => ({ scope, label: field.label, before: show(field.old), after: show(field.current) }));
};

const settingsChanges = (before: PageDocument | null, after: PageDocument): DocumentChange[] => {
    const scope = PAGES_TEXT.diff.settings;
    const changes: DocumentChange[] = [];
    if (before && before.showInNavigation !== after.showInNavigation) {
        changes.push({
            scope,
            label: PAGES_TEXT.diff.showInNavigation,
            before: show(before.showInNavigation),
            after: show(after.showInNavigation),
        });
    }

    changes.push(...postChanges(before, after));
    const languages = new Set([...Object.keys(before?.localized ?? {}), ...Object.keys(after.localized)]);
    for (const language of languages) {
        const old: Partial<PageLocalized> = before?.localized[language] ?? {};
        const current: Partial<PageLocalized> = after.localized[language] ?? {};
        for (const key of LOCALIZED_KEYS.filter((candidate) => !same(old[candidate], current[candidate]))) {
            changes.push({
                scope,
                label: PAGES_TEXT.diff.localized[key],
                language,
                before: show(old[key]),
                after: show(current[key]),
            });
        }
    }

    return changes;
};

const sectionScope = (model: ContentModel, section: Section, index: number) =>
    PAGES_TEXT.diff.section(findSectionType(model, section.type)?.label ?? section.type, index);

const sectionChanges = (
    model: ContentModel,
    old: Section | undefined,
    section: Section,
    index: number,
    context: DiffContext,
) => {
    const scope = sectionScope(model, section, index);
    if (!old) {
        return [{ scope, label: '', before: EDITOR_TEXT.fields.emptyValue, after: PAGES_TEXT.diff.sectionAdded }];
    }

    const visibility: DocumentChange[] =
        old.hidden === section.hidden
            ? []
            : [
                  {
                      scope,
                      label: '',
                      before: '',
                      after: section.hidden ? PAGES_TEXT.diff.sectionHidden : PAGES_TEXT.diff.sectionShown,
                  },
              ];
    const fields = findSectionType(model, section.type)?.fields ?? [];
    return [...visibility, ...inScope(scope, diffValues(fields, old.values, section.values, context))];
};

/**
 * What changes from `before` to `after`, readable: settings per language, sections added, removed,
 * hidden or moved, and every changed field per language. `before` null means never published.
 */
export const diffPages = (
    before: PageDocument | null,
    after: PageDocument,
    model: ContentModel,
    context: DiffContext,
): DocumentChange[] => {
    const oldSections = before?.sections ?? [];
    const changes = settingsChanges(before, after);
    after.sections.forEach((section, index) => {
        const old = oldSections.find((candidate) => candidate.id === section.id);
        changes.push(...sectionChanges(model, old, section, index, context));
    });
    oldSections
        .filter((old) => !after.sections.some((section) => section.id === old.id))
        .forEach((old, index) => {
            changes.push({
                scope: sectionScope(model, old, index),
                label: '',
                before: PAGES_TEXT.diff.sectionRemoved,
                after: '',
            });
        });

    const order = (sections: Section[], ids: Set<string>) => sections.map((s) => s.id).filter((id) => ids.has(id));
    const common = new Set(oldSections.map((s) => s.id).filter((id) => after.sections.some((s) => s.id === id)));
    if (!same(order(oldSections, common), order(after.sections, common))) {
        changes.push({ scope: PAGES_TEXT.diff.reordered, label: '', before: '', after: EDITOR_TEXT.diff.reordered });
    }

    return changes;
};
