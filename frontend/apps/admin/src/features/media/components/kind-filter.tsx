import { cn } from '@brickhouse/ui/utils';
import type { MediaKindFilter } from '../types';
import { MEDIA_TEXT } from '../utils/media-text';

type KindFilterProps = {
    value: MediaKindFilter;
    onChange: (value: MediaKindFilter) => void;
};

const OPTIONS: readonly MediaKindFilter[] = ['all', 'image', 'video'];

/** Alles / Afbeeldingen / Video's, as a row of toggle buttons. */
export const KindFilter = ({ value, onChange }: KindFilterProps) => (
    <fieldset className="flex flex-wrap items-center gap-2">
        <legend className="sr-only">{MEDIA_TEXT.filters.kindLabel}</legend>
        <div className="inline-flex w-fit rounded-md border border-input bg-card p-0.5">
            {OPTIONS.map((option) => (
                <button
                    key={option}
                    type="button"
                    aria-pressed={value === option}
                    onClick={() => onChange(option)}
                    className={cn(
                        'rounded px-3 py-1.5 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                        value === option ? 'bg-primary text-primary-foreground' : 'text-primary hover:bg-primary/5',
                    )}
                >
                    {MEDIA_TEXT.filters[option]}
                </button>
            ))}
        </div>
    </fieldset>
);
