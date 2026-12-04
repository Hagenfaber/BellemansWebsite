import { Button } from '@brickhouse/ui/ui/button';
import { cn } from '@brickhouse/ui/utils';
import { AlertTriangle, Check, CircleDot, Loader2 } from 'lucide-react';
import type { AutosaveState } from '../utils/autosave-machine';
import { EDITOR_TEXT } from '../utils/editor-text';

type AutosaveIndicatorProps = {
    state: AutosaveState;
    onRetry: () => void;
};

const VIEW = {
    saved: { label: EDITOR_TEXT.autosave.saved, icon: Check, tone: 'text-primary' },
    saving: { label: EDITOR_TEXT.autosave.saving, icon: Loader2, tone: 'text-primary/70' },
    dirty: { label: EDITOR_TEXT.autosave.unsaved, icon: CircleDot, tone: 'text-amber-700' },
    error: { label: EDITOR_TEXT.autosave.error, icon: AlertTriangle, tone: 'text-destructive' },
    conflict: { label: EDITOR_TEXT.autosave.conflict, icon: AlertTriangle, tone: 'text-destructive' },
} as const;

/** "Opgeslagen / Opslaan… / Niet opgeslagen", announced politely; a failed save offers a retry. */
export const AutosaveIndicator = ({ state, onRetry }: AutosaveIndicatorProps) => {
    const view = VIEW[state.status];
    const Icon = view.icon;

    return (
        <div className="flex items-center gap-2">
            <p
                role="status"
                aria-live="polite"
                className={cn('flex items-center gap-1.5 text-sm font-medium', view.tone)}
            >
                <Icon className={cn('size-4', state.status === 'saving' && 'animate-spin')} aria-hidden="true" />
                {view.label}
            </p>
            {state.status === 'error' && (
                <Button type="button" variant="outline" size="sm" onClick={onRetry} title={state.error?.message}>
                    {EDITOR_TEXT.autosave.retry}
                </Button>
            )}
        </div>
    );
};
