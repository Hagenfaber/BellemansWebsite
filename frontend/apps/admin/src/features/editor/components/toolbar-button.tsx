import { Button } from '@brickhouse/ui/ui/button';
import { cn } from '@brickhouse/ui/utils';
import type { PropsWithChildren } from 'react';

type ToolbarButtonProps = PropsWithChildren<{
    label: string;
    active?: boolean;
    disabled?: boolean;
    onClick: () => void;
}>;

/** An icon button of the rich-text toolbar; keeps the editor's selection by not taking focus on press. */
export const ToolbarButton = ({ label, active, disabled, onClick, children }: ToolbarButtonProps) => (
    <Button
        type="button"
        variant="ghost"
        size="icon"
        className={cn(
            'size-8',
            active && 'bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground',
        )}
        aria-label={label}
        title={label}
        aria-pressed={active}
        disabled={disabled}
        onMouseDown={(event) => event.preventDefault()}
        onClick={onClick}
    >
        {children}
    </Button>
);
