import { Badge } from '@brickhouse/ui/ui/badge';
import { cn } from '@brickhouse/ui/utils';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { DynamicIcon, type IconName } from 'lucide-react/dynamic';
import { DragHandle, SortableItem } from '@/components/sortable';
import type { SectionTypeDefinition } from '@/features/content-model/types';
import { GroupedFieldsForm } from '@/features/editor/components';
import { useEditorContext } from '@/features/editor/context';
import type { Section } from '@/features/editor/types';
import { issuesAt, sectionValuesPath, summaryText } from '@/features/editor/utils';
import { PAGES_TEXT } from '../utils/pages-text';
import { SectionCardActions } from './section-card-actions';

type SectionCardProps = {
    section: Section;
    type: SectionTypeDefinition | undefined;
    index: number;
    count: number;
    expanded: boolean;
    onToggle: () => void;
    actions: Omit<Parameters<typeof SectionCardActions>[0], 'section' | 'label' | 'index' | 'count'>;
};

/** A section of the page: what it is and says when collapsed; its generated form when expanded. */
export const SectionCard = ({ section, type, index, count, expanded, onToggle, actions }: SectionCardProps) => {
    const { languages, issues } = useEditorContext();
    const label = type?.label ?? section.type;
    const issuePath = sectionValuesPath(index);
    const issueCount = issuesAt(issues, `sections[${index}]`).length;
    const summary = type ? summaryText(type.fields, section.values, languages.defaultLanguage) : '';
    const Chevron = expanded ? ChevronDown : ChevronRight;
    const text = PAGES_TEXT.sections;

    return (
        <SortableItem id={section.id}>
            {(handle) => (
                <article
                    id={`section-${section.id}`}
                    data-section-id={section.id}
                    aria-label={`${text.position(index)}: ${label}`}
                    className={cn(
                        'rounded-xl border bg-card shadow-sm',
                        expanded ? 'border-primary/40' : 'border-border',
                        section.hidden && 'opacity-70',
                    )}
                >
                    <header className="flex flex-wrap items-center gap-1 p-2">
                        <DragHandle label={label} {...handle} />
                        <button
                            type="button"
                            onClick={onToggle}
                            aria-expanded={expanded}
                            className="flex min-w-0 flex-1 items-center gap-2 rounded-md p-1 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                            <Chevron className="size-4 shrink-0" aria-hidden="true" />
                            {type && (
                                <DynamicIcon
                                    name={type.icon as IconName}
                                    className="size-4 shrink-0 text-muted-foreground"
                                    aria-hidden="true"
                                />
                            )}
                            <span className="font-medium text-primary">{label}</span>
                            {summary && <span className="truncate text-sm text-muted-foreground">{summary}</span>}
                        </button>
                        {section.hidden && <Badge variant="muted">{text.hidden}</Badge>}
                        {issueCount > 0 && <Badge variant="outline">{text.issues(issueCount)}</Badge>}
                        <SectionCardActions section={section} label={label} index={index} count={count} {...actions} />
                    </header>
                    {expanded && (
                        <div className="border-t border-border p-4">
                            {type ? (
                                <GroupedFieldsForm
                                    fields={type.fields}
                                    values={section.values}
                                    path={{ sectionId: section.id }}
                                    issuePath={issuePath}
                                />
                            ) : (
                                <p className="text-sm text-destructive">{text.unknownType(section.type)}</p>
                            )}
                        </div>
                    )}
                </article>
            )}
        </SortableItem>
    );
};
