import { Button } from '@brickhouse/ui/ui/button';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import { SortableList } from '@/components/sortable';
import type { ContentModel } from '@/features/content-model/types';
import { findSectionType } from '@/features/content-model/utils';
import { TranslateEmptyFieldsButton } from '@/features/editor/components';
import { useEditorContext } from '@/features/editor/context';
import type { PageDocument } from '@/features/editor/types';
import { collectTranslationJobs, type PageAction } from '@/features/editor/utils';
import { useSectionActions } from '../hooks/use-section-actions';
import { PAGES_TEXT } from '../utils/pages-text';
import { SectionCard } from './section-card';
import { SectionPickerDialog } from './section-picker-dialog';

type SectionsPanelProps = {
    document: PageDocument;
    model: ContentModel;
    dispatch: (action: PageAction) => void;
    undo: () => void;
    expanded: ReadonlySet<string>;
    onExpandedChange: (sectionId: string, open: boolean) => void;
};

/** The page's sections in order: reorder, hide, duplicate, remove, add from the library, translate. */
export const SectionsPanel = ({ document, model, dispatch, undo, expanded, onExpandedChange }: SectionsPanelProps) => {
    const { languages } = useEditorContext();
    const [insertAt, setInsertAt] = useState<number | undefined>();
    const actions = useSectionActions({ dispatch, undo, defaultLanguage: languages.defaultLanguage });
    const sections = document.sections;
    const labelOf = (id: string) => {
        const section = sections.find((candidate) => candidate.id === id);
        return section ? (findSectionType(model, section.type)?.label ?? section.type) : id;
    };

    const collectJobs = () => {
        const target = languages.targetLanguage;
        if (!target) {
            return [];
        }

        return sections.flatMap((section) => {
            const fields = findSectionType(model, section.type)?.fields ?? [];
            return collectTranslationJobs(
                fields,
                section.values,
                { sectionId: section.id },
                { source: languages.defaultLanguage, target },
            );
        });
    };

    return (
        <div className="grid grid-cols-1 gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-semibold text-primary">{PAGES_TEXT.sections.heading}</h2>
                <TranslateEmptyFieldsButton collectJobs={collectJobs} />
            </div>
            {sections.length === 0 && <p className="text-sm text-muted-foreground">{PAGES_TEXT.sections.empty}</p>}
            <SortableList ids={sections.map((section) => section.id)} labelOf={labelOf} onMove={actions.move}>
                <div className="grid grid-cols-1 gap-2">
                    {sections.map((section, index) => (
                        <SectionCard
                            key={section.id}
                            section={section}
                            type={findSectionType(model, section.type)}
                            index={index}
                            count={sections.length}
                            expanded={expanded.has(section.id)}
                            onToggle={() => onExpandedChange(section.id, !expanded.has(section.id))}
                            actions={{
                                onMove: (to) => actions.move(index, to),
                                onHidden: (hidden) => actions.setHidden(section, hidden),
                                onDuplicate: () => onExpandedChange(actions.duplicate(section), true),
                                onRemove: () => actions.remove(section, labelOf(section.id)),
                            }}
                        />
                    ))}
                </div>
            </SortableList>
            <Button
                type="button"
                variant="outline"
                className="w-full border-dashed"
                onClick={() => setInsertAt(sections.length)}
            >
                <Plus aria-hidden="true" />
                {PAGES_TEXT.sections.add}
            </Button>
            <SectionPickerDialog
                open={insertAt !== undefined}
                onOpenChange={(open) => setInsertAt(open ? insertAt : undefined)}
                types={model.sectionTypes}
                onPick={(type) => {
                    onExpandedChange(actions.add(type, insertAt ?? sections.length), true);
                    setInsertAt(undefined);
                }}
            />
        </div>
    );
};
