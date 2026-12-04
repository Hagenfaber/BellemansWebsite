import { useState } from 'react';
import type { BuilderSearch, BuilderTab } from '../utils/builder-search';
import { focusField } from '../utils/focus-field';

type UseBuilderViewOptions = {
    search: BuilderSearch;
    onSearchChange: (next: Partial<BuilderSearch>) => void;
    initialPreviewLanguage: string;
};

/** The builder's view state: open tab and sections, preview visibility, language and focus. */
export const useBuilderView = ({ search, onSearchChange, initialPreviewLanguage }: UseBuilderViewOptions) => {
    const [expanded, setExpanded] = useState<ReadonlySet<string>>(
        () => new Set(search.section ? [search.section] : []),
    );
    const [previewOpen, setPreviewOpen] = useState(true);
    const [previewLanguage, setPreviewLanguage] = useState(initialPreviewLanguage);
    const [focusedSection, setFocusedSection] = useState<string | undefined>(search.section);

    const setSectionExpanded = (sectionId: string, open: boolean) => {
        setExpanded((current) => {
            const next = new Set(current);
            if (open) {
                next.add(sectionId);
                return next;
            }

            next.delete(sectionId);
            return next;
        });
        if (open) {
            setFocusedSection(sectionId);
        }
    };

    /** A click in the preview: open the sections tab and that section, and focus the field. */
    const select = ({ sectionId, field }: { sectionId: string; field?: string }) => {
        onSearchChange({ tab: 'sections', section: sectionId });
        setExpanded((current) => new Set([...current, sectionId]));
        focusField(sectionId, field);
    };

    return {
        tab: (search.tab ?? 'sections') as BuilderTab,
        setTab: (tab: BuilderTab) => onSearchChange({ tab }),
        expanded,
        setSectionExpanded,
        focusedSection,
        select,
        previewOpen,
        togglePreview: () => setPreviewOpen((open) => !open),
        previewLanguage,
        setPreviewLanguage,
        device: search.device ?? 'desktop',
    };
};
