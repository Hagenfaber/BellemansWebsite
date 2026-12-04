import { cn } from '@brickhouse/ui/utils';
import type { ContactRequestStatus } from '../types';
import { MESSAGE_FILTERS } from '../utils/message-status';
import { MESSAGES_TEXT } from '../utils/messages-text';

type MessageStatusFilterProps = {
    value: ContactRequestStatus | undefined;
    onChange: (status: ContactRequestStatus | undefined) => void;
};

/** Alle / Mislukt / In wachtrij / Verzonden, as a row of toggle buttons. */
export const MessageStatusFilter = ({ value, onChange }: MessageStatusFilterProps) => (
    <fieldset className="flex flex-wrap items-center gap-2">
        <legend className="sr-only">{MESSAGES_TEXT.filter.label}</legend>
        <div className="inline-flex w-fit flex-wrap rounded-md border border-input bg-card p-0.5">
            {MESSAGE_FILTERS.map((filter) => (
                <button
                    key={filter.id}
                    type="button"
                    aria-pressed={value === filter.status}
                    onClick={() => onChange(filter.status)}
                    className={cn(
                        'rounded px-3 py-1.5 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                        value === filter.status
                            ? 'bg-primary text-primary-foreground'
                            : 'text-primary hover:bg-primary/5',
                    )}
                >
                    {filter.label}
                </button>
            ))}
        </div>
    </fieldset>
);
