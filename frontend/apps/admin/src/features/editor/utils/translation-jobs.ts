import type { FieldDefinition } from '@/features/content-model/types';
import type { Values, ValuesPath } from '../types';
import { isEmptyValue, languageMap } from './field-values';
import { listItems } from './list-ops';
import type { ValueChange } from './values-reducer';

export type TranslationFormat = 'text' | 'markdown';

/** One text to translate, and how its translation becomes the target language's value. */
export type TranslationJob = {
    path: ValuesPath;
    field: FieldDefinition;
    format: TranslationFormat;
    source: string;
    toValue: (translated: string) => unknown;
};

const isObject = (value: unknown): value is Record<string, unknown> =>
    typeof value === 'object' && value !== null && !Array.isArray(value);

const textOf = (value: unknown, key?: string): string => {
    const text = key && isObject(value) ? value[key] : value;
    return typeof text === 'string' ? text : '';
};

/**
 * What can be machine-translated from a source value: the text itself, a link's label (same target)
 * or an image's alt text (same image). Undefined when there is nothing to translate.
 */
export const jobForValue = (
    field: FieldDefinition,
    path: ValuesPath,
    sourceValue: unknown,
): TranslationJob | undefined => {
    const base = { path, field };
    switch (field.kind) {
        case 'text':
        case 'longText':
            return textOf(sourceValue)
                ? { ...base, format: 'text', source: textOf(sourceValue), toValue: (t) => t }
                : undefined;
        case 'markdown':
            return textOf(sourceValue)
                ? { ...base, format: 'markdown', source: textOf(sourceValue), toValue: (t) => t }
                : undefined;
        case 'link':
        case 'image': {
            const key = field.kind === 'link' ? 'label' : 'alt';
            const source = textOf(sourceValue, key);
            return source && isObject(sourceValue)
                ? { ...base, format: 'text', source, toValue: (t) => ({ ...sourceValue, [key]: t }) }
                : undefined;
        }
        default:
            return undefined;
    }
};

type Languages = { source: string; target: string };

const fieldJobs = (
    field: FieldDefinition,
    values: Values,
    path: ValuesPath,
    languages: Languages,
): TranslationJob[] => {
    if (field.kind === 'list') {
        return listItems(values, field.name).flatMap((item) =>
            collectTranslationJobs(
                field.fields,
                item.values,
                { ...path, item: { listField: field.name, itemId: item.id } },
                languages,
            ),
        );
    }

    if (!field.translatable) {
        return [];
    }

    const map = languageMap(values, field);
    if (!isEmptyValue(map[languages.target])) {
        return [];
    }

    const job = jobForValue(field, path, map[languages.source]);
    return job ? [job] : [];
};

/** Every translatable value that is empty in the target language but filled in the source language. */
export const collectTranslationJobs = (
    fields: readonly FieldDefinition[],
    values: Values,
    path: ValuesPath,
    languages: Languages,
): TranslationJob[] => fields.flatMap((field) => fieldJobs(field, values, path, languages));

/** The jobs of one format, in their original order, with their positions in the full list. */
export const jobsOfFormat = (jobs: readonly TranslationJob[], format: TranslationFormat) =>
    jobs.map((job, index) => ({ job, index })).filter(({ job }) => job.format === format);

/** Turns translated texts (same order as the jobs) into one batch of value changes. */
export const toValueChanges = (
    jobs: readonly TranslationJob[],
    translated: readonly string[],
    targetLanguage: string,
): ValueChange[] =>
    jobs.flatMap((job, index) => {
        const text = translated[index];
        if (text === undefined) {
            return [];
        }

        return [{ path: job.path, field: job.field, language: targetLanguage, value: job.toValue(text) }];
    });
