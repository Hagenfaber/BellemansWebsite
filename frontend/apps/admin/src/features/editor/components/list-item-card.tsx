import { ChevronDown, ChevronRight } from 'lucide-react';
import { DragHandle, SortableItem } from '@/components/sortable';
import type { FieldDefinition } from '@/features/content-model/types';
import { useEditorContext } from '../context/editor-context';
import type { ListItem, ValuesPath } from '../types';
import { EDITOR_TEXT } from '../utils/editor-text';
import { issuesAt, itemValuesPath } from '../utils/issue-paths';
import { summaryText } from '../utils/summary-text';
import { ItemFields } from './item-fields';
import { ListItemActions } from './list-item-actions';

type ListItemCardProps = {
    listField: FieldDefinition;
    item: ListItem;
    position: { index: number; count: number };
    path: ValuesPath;
    issuePath: string;
    expanded: boolean;
    onToggle: () => void;
};

/** One list item: a header with its summary and actions, and its fields when expanded. */
export const ListItemCard = ({ listField, item, position, path, issuePath, expanded, onToggle }: ListItemCardProps) => {
    const { languages, issues } = useEditorContext();
    const name = EDITOR_TEXT.list.item(listField.itemLabel ?? listField.label, position.index + 1);
    const itemPath = itemValuesPath(issuePath, listField.name, position.index);
    const flagged = issuesAt(issues, itemPath).length > 0;
    const summary = summaryText(listField.fields, item.values, languages.defaultLanguage);
    const Chevron = expanded ? ChevronDown : ChevronRight;

    return (
        <SortableItem id={item.id}>
            {(handle) => (
                <div className="min-w-0 rounded-lg border border-primary/15 bg-background/40">
                    <div className="flex items-center gap-1 p-1.5">
                        <DragHandle label={name} {...handle} />
                        <button
                            type="button"
                            onClick={onToggle}
                            aria-expanded={expanded}
                            className="flex min-w-0 flex-1 items-center gap-2 rounded-md px-1 py-1 text-left text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                            <Chevron className="size-4 shrink-0" aria-hidden="true" />
                            <span className="shrink-0 font-medium text-primary">{name}</span>
                            {summary && <span className="truncate text-muted-foreground">{summary}</span>}
                            {flagged && (
                                <span className="size-2 shrink-0 rounded-full bg-amber-500" aria-hidden="true" />
                            )}
                        </button>
                        <ListItemActions
                            listField={listField}
                            path={path}
                            itemId={item.id}
                            name={name}
                            index={position.index}
                            count={position.count}
                        />
                    </div>
                    {expanded && (
                        <div className="border-t border-primary/10 p-3">
                            <ItemFields
                                fields={listField.fields}
                                values={item.values}
                                path={{ ...path, item: { listField: listField.name, itemId: item.id } }}
                                issuePath={itemPath}
                            />
                        </div>
                    )}
                </div>
            )}
        </SortableItem>
    );
};
