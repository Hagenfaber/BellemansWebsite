import type { PageDocument, PageLocalized, PostMeta, Section } from '../types';
import { moveElement } from './list-ops';
import { emptyLocalized } from './parse-documents';
import { applyValuesAction, isValuesAction, type ValuesAccess, type ValuesAction } from './values-reducer';

export type PageAction =
    | ValuesAction
    | { type: 'addSection'; section: Section; index: number }
    | { type: 'moveSection'; from: number; to: number }
    /** `copy` comes from `cloneSection`, so the reducer stays free of id generation. */
    | { type: 'duplicateSection'; sectionId: string; copy: Section }
    | { type: 'removeSection'; sectionId: string }
    | { type: 'setSectionHidden'; sectionId: string; hidden: boolean }
    | { type: 'setLocalized'; language: string; patch: Partial<PageLocalized> }
    | { type: 'setShowInNavigation'; value: boolean }
    /** Posts only: the date or the cover image. */
    | { type: 'setPost'; patch: Partial<PostMeta> };

const sectionValues: ValuesAccess<PageDocument> = (document, sectionId, update) => ({
    ...document,
    sections: document.sections.map((section) =>
        section.id === sectionId ? { ...section, values: update(section.values) } : section,
    ),
});

const mapSection = (
    document: PageDocument,
    sectionId: string,
    update: (section: Section) => Section,
): PageDocument => ({
    ...document,
    sections: document.sections.map((section) => (section.id === sectionId ? update(section) : section)),
});

const insertAt = <T>(items: readonly T[], index: number, item: T): T[] => {
    const at = Math.max(0, Math.min(index, items.length));
    return [...items.slice(0, at), item, ...items.slice(at)];
};

const duplicate = (document: PageDocument, sectionId: string, copy: Section): PageDocument => {
    const index = document.sections.findIndex((section) => section.id === sectionId);
    if (index < 0) {
        return document;
    }

    return { ...document, sections: insertAt(document.sections, index + 1, copy) };
};

/** A language gets its localized entry on first edit; slug and label start empty. */
const setLocalized = (document: PageDocument, language: string, patch: Partial<PageLocalized>): PageDocument => ({
    ...document,
    localized: {
        ...document.localized,
        [language]: { ...(document.localized[language] ?? emptyLocalized('', '')), ...patch },
    },
});

const EMPTY_POST: PostMeta = { date: '', coverImage: null };

type SectionAction = Exclude<PageAction, ValuesAction>;

const applySectionAction = (document: PageDocument, action: SectionAction): PageDocument => {
    switch (action.type) {
        case 'addSection':
            return { ...document, sections: insertAt(document.sections, action.index, action.section) };
        case 'moveSection':
            return { ...document, sections: moveElement(document.sections, action.from, action.to) };
        case 'duplicateSection':
            return duplicate(document, action.sectionId, action.copy);
        case 'removeSection':
            return { ...document, sections: document.sections.filter((section) => section.id !== action.sectionId) };
        case 'setSectionHidden':
            return mapSection(document, action.sectionId, (section) => ({ ...section, hidden: action.hidden }));
        case 'setLocalized':
            return setLocalized(document, action.language, action.patch);
        case 'setShowInNavigation':
            return { ...document, showInNavigation: action.value };
        case 'setPost':
            return { ...document, post: { ...(document.post ?? EMPTY_POST), ...action.patch } };
        default: {
            const unknownAction: never = action;
            throw new Error(`Unknown page action ${JSON.stringify(unknownAction)}`);
        }
    }
};

/** Every edit of a page document. Pure: ids and copies are made by the caller. */
export const pageReducer = (document: PageDocument, action: PageAction): PageDocument => {
    if (isValuesAction(action)) {
        return applyValuesAction(document, action, sectionValues);
    }

    return applySectionAction(document, action);
};
