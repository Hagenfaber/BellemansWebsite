import { Button } from '@brickhouse/ui/ui/button';
import { Plus } from 'lucide-react';
import { useId, useState } from 'react';
import { SortableList } from '@/components/sortable';
import type { FieldDefinition } from '@/features/content-model/types';
import { useEditorContext } from '../context/editor-context';
import { useListActions } from '../hooks/use-list-actions';
import type { Values, ValuesPath } from '../types';
import { EDITOR_TEXT } from '../utils/editor-text';
import { fieldPath, issuesExactlyAt } from '../utils/issue-paths';
import { listItems } from '../utils/list-ops';
import { FieldIssues } from './field-issues';
import { FieldLabel } from './field-label';
import { ListItemCard } from './list-item-card';

type ListFieldProps = {
    field: FieldDefinition;
    values: Values;
    path: ValuesPath;
    issuePath: string;
};

/** A list: its items in order (drag, keyboard or buttons), each collapsible, and "add" up to the maximum. */
export const ListField = ({ field, values, path, issuePath }: ListFieldProps) => {
    const { issues } = useEditorContext();
    const actions = useListActions(field, path);
    const id = useId();
    const items = listItems(values, field.name);
    const [expanded, setExpanded] = useState<ReadonlySet<string>>(
        () => new Set(items.length === 1 ? [items[0]?.id ?? ''] : []),
    );
    const itemLabel = field.itemLabel ?? field.label;
    const atMax = field.maxItems !== undefined && items.length >= field.maxItems;
    const listIssues = issuesExactlyAt(issues, fieldPath(issuePath, field.name));

    const toggle = (itemId: string) =>
        setExpanded((current) => {
            const next = new Set(current);
            if (!next.delete(itemId)) {
                next.add(itemId);
            }

            return next;
        });

    const add = () => {
        const itemId = actions.add();
        setExpanded((current) => new Set([...current, itemId]));
    };

    return (
        <section aria-labelledby={`${id}-label`} className="grid grid-cols-1 gap-2">
            <div className="flex items-end justify-between gap-2">
                <FieldLabel id={`${id}-label`} field={field} />
                <span className="text-xs text-muted-foreground">
                    {EDITOR_TEXT.list.count(items.length, field.maxItems)}
                </span>
            </div>
            <FieldIssues id={`${id}-issues`} issues={listIssues} />
            {items.length === 0 && <p className="text-sm text-muted-foreground">{EDITOR_TEXT.list.empty}</p>}
            <SortableList
                ids={items.map((item) => item.id)}
                labelOf={(itemId) =>
                    EDITOR_TEXT.list.item(itemLabel, items.findIndex((item) => item.id === itemId) + 1)
                }
                onMove={actions.move}
            >
                <div className="grid grid-cols-1 gap-2">
                    {items.map((item, index) => (
                        <ListItemCard
                            key={item.id}
                            listField={field}
                            item={item}
                            position={{ index, count: items.length }}
                            path={path}
                            issuePath={issuePath}
                            expanded={expanded.has(item.id)}
                            onToggle={() => toggle(item.id)}
                        />
                    ))}
                </div>
            </SortableList>
            <Button type="button" variant="outline" size="sm" className="w-fit" onClick={add} disabled={atMax}>
                <Plus aria-hidden="true" />
                {EDITOR_TEXT.list.add(itemLabel)}
            </Button>
        </section>
    );
};
