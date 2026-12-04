import { toast } from 'sonner';
import type { SectionTypeDefinition } from '@/features/content-model/types';
import type { Section } from '@/features/editor/types';
import { cloneSection, newSection, type PageAction, randomId } from '@/features/editor/utils';
import { PAGES_TEXT } from '../utils/pages-text';

type UseSectionActionsOptions = {
    dispatch: (action: PageAction) => void;
    undo: () => void;
    defaultLanguage: string;
};

type UseSectionActionsReturn = {
    /** Adds a section with the schema's defaults at `index`; returns its id. */
    add: (type: SectionTypeDefinition, index: number) => string;
    move: (from: number, to: number) => void;
    duplicate: (section: Section) => string;
    setHidden: (section: Section, hidden: boolean) => void;
    /** Removes the section, with a toast that undoes it. */
    remove: (section: Section, label: string) => void;
};

/** The section-level edits of the page builder, all undoable. */
export const useSectionActions = ({
    dispatch,
    undo,
    defaultLanguage,
}: UseSectionActionsOptions): UseSectionActionsReturn => ({
    add: (type, index) => {
        const section = newSection(type, defaultLanguage, randomId);
        dispatch({ type: 'addSection', section, index });
        return section.id;
    },
    move: (from, to) => dispatch({ type: 'moveSection', from, to }),
    duplicate: (section) => {
        const copy = cloneSection(section, randomId);
        dispatch({ type: 'duplicateSection', sectionId: section.id, copy });
        return copy.id;
    },
    setHidden: (section, hidden) => dispatch({ type: 'setSectionHidden', sectionId: section.id, hidden }),
    remove: (section, label) => {
        dispatch({ type: 'removeSection', sectionId: section.id });
        toast(PAGES_TEXT.sections.removed(label), { action: { label: PAGES_TEXT.sections.undo, onClick: undo } });
    },
});
