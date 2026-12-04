import type { FieldDefinition } from '@/features/content-model/types';

/** What every value control gets: one field's value in one language (or its raw value). */
export type ControlProps = {
    id: string;
    field: FieldDefinition;
    language: string;
    value: unknown;
    onChange: (value: unknown) => void;
    invalid: boolean;
    /** Ids of the hint, count and issue texts that describe the control. */
    describedBy?: string;
    /** In the target language: the default language's value, to copy an image or link target from. */
    sourceValue?: unknown;
};
