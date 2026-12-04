import { Button } from '@brickhouse/ui/ui/button';
import { ArrowDown, ArrowUp, Copy, Eye, EyeOff, Trash2 } from 'lucide-react';
import type { Section } from '@/features/editor/types';
import { PAGES_TEXT } from '../utils/pages-text';

type SectionCardActionsProps = {
    section: Section;
    label: string;
    index: number;
    count: number;
    onMove: (to: number) => void;
    onHidden: (hidden: boolean) => void;
    onDuplicate: () => void;
    onRemove: () => void;
};

/** Move, hide, duplicate and remove; each named after its section for screen readers. */
export const SectionCardActions = ({
    section,
    label,
    index,
    count,
    onMove,
    onHidden,
    onDuplicate,
    onRemove,
}: SectionCardActionsProps) => {
    const text = PAGES_TEXT.sections;
    const buttons = [
        { key: 'up', label: text.moveUp, icon: ArrowUp, disabled: index === 0, onClick: () => onMove(index - 1) },
        {
            key: 'down',
            label: text.moveDown,
            icon: ArrowDown,
            disabled: index === count - 1,
            onClick: () => onMove(index + 1),
        },
        {
            key: 'hide',
            label: section.hidden ? text.show : text.hide,
            icon: section.hidden ? Eye : EyeOff,
            disabled: false,
            onClick: () => onHidden(!section.hidden),
        },
        { key: 'duplicate', label: text.duplicate, icon: Copy, disabled: false, onClick: onDuplicate },
        { key: 'remove', label: text.remove, icon: Trash2, disabled: false, onClick: onRemove },
    ];

    return (
        <div className="flex items-center">
            {buttons.map(({ key, label: action, icon: Icon, disabled, onClick }) => (
                <Button
                    key={key}
                    type="button"
                    variant="ghost"
                    size="icon"
                    className={key === 'remove' ? 'size-8 text-destructive' : 'size-8'}
                    aria-label={`${label}: ${action}`}
                    title={action}
                    disabled={disabled}
                    onClick={onClick}
                >
                    <Icon aria-hidden="true" />
                </Button>
            ))}
        </div>
    );
};
