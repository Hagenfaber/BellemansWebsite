import { Button } from '@brickhouse/ui/ui/button';
import { ArrowDown, ArrowUp, Copy, Trash2 } from 'lucide-react';
import type { FieldDefinition } from '@/features/content-model/types';
import { useListActions } from '../hooks/use-list-actions';
import type { ValuesPath } from '../types';
import { EDITOR_TEXT } from '../utils/editor-text';

type ListItemActionsProps = {
    listField: FieldDefinition;
    path: ValuesPath;
    itemId: string;
    name: string;
    index: number;
    count: number;
};

/** Move, duplicate and remove for one list item, within the schema's minimum and maximum. */
export const ListItemActions = ({ listField, path, itemId, name, index, count }: ListItemActionsProps) => {
    const actions = useListActions(listField, path);
    const text = EDITOR_TEXT.list;
    const atMax = listField.maxItems !== undefined && count >= listField.maxItems;
    const atMin = listField.minItems !== undefined && count <= listField.minItems;
    const buttons = [
        { label: text.moveUp, icon: ArrowUp, disabled: index === 0, onClick: () => actions.move(index, index - 1) },
        {
            label: text.moveDown,
            icon: ArrowDown,
            disabled: index === count - 1,
            onClick: () => actions.move(index, index + 1),
        },
        { label: text.duplicate, icon: Copy, disabled: atMax, onClick: () => actions.duplicate(itemId) },
        { label: text.remove, icon: Trash2, disabled: atMin, onClick: () => actions.remove(itemId) },
    ];

    return (
        <>
            {buttons.map(({ label, icon: Icon, disabled, onClick }) => (
                <Button
                    key={label}
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="size-8"
                    aria-label={`${name}: ${label}`}
                    title={label}
                    disabled={disabled}
                    onClick={onClick}
                >
                    <Icon aria-hidden="true" />
                </Button>
            ))}
        </>
    );
};
