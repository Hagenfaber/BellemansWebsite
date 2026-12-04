import { Button } from '@brickhouse/ui/ui/button';
import { RotateCcw } from 'lucide-react';
import { MEDIA_TEXT } from '../utils/media-text';

type MediaSaveBarProps = {
    changed: boolean;
    canSave: boolean;
    isSaving: boolean;
    onReset: () => void;
};

/**
 * Save and undo for the detail form, kept in view at the bottom of the panel while the form scrolls.
 * The status line is always rendered, so "Niet-opgeslagen wijzigingen" is announced when it appears.
 */
export const MediaSaveBar = ({ changed, canSave, isSaving, onReset }: MediaSaveBarProps) => {
    const text = MEDIA_TEXT.details;

    return (
        <div className="sticky bottom-0 z-10 -mx-6 flex flex-wrap items-center justify-end gap-2 border-t border-primary/10 bg-background/95 px-6 py-3 backdrop-blur">
            <span role="status" className="mr-auto text-sm text-muted-foreground">
                {changed ? text.unsaved : ''}
            </span>
            <Button type="button" variant="outline" disabled={!changed || isSaving} onClick={onReset}>
                <RotateCcw aria-hidden="true" />
                {text.reset}
            </Button>
            <Button type="submit" disabled={!canSave}>
                {isSaving ? text.saving : text.save}
            </Button>
        </div>
    );
};
