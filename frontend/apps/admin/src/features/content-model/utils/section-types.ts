import { type ContentModel, SECTION_CATEGORIES, type SectionCategory, type SectionTypeDefinition } from '../types';

export const findSectionType = (model: ContentModel, type: string): SectionTypeDefinition | undefined =>
    model.sectionTypes.find((sectionType) => sectionType.type === type);

export type SectionTypeGroup = { category: SectionCategory; types: SectionTypeDefinition[] };

/** The picker's groups, in the documented category order; empty categories are left out. */
export const groupSectionTypes = (types: readonly SectionTypeDefinition[]): SectionTypeGroup[] =>
    SECTION_CATEGORIES.map((category) => ({
        category,
        types: types.filter((type) => type.category === category),
    })).filter((group) => group.types.length > 0);

/** A case- and accent-insensitive search over a type's label and description. */
export const matchesSectionSearch = (type: SectionTypeDefinition, search: string): boolean => {
    const needle = normalizeForSearch(search.trim());
    if (!needle) {
        return true;
    }

    return normalizeForSearch(`${type.label} ${type.description}`).includes(needle);
};

const normalizeForSearch = (text: string): string =>
    text
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase();
