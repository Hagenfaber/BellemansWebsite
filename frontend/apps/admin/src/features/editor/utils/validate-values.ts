import type { FieldDefinition } from '@/features/content-model/types';
import { ALT_MAX_LENGTH, COLOR_PATTERN, isTextKind, LINK_URL_PATTERN } from '@/features/content-model/utils';
import type { Issue, Values } from '../types';
import { EDITOR_TEXT } from './editor-text';
import { isEmptyValue, languageMap } from './field-values';
import { fieldPath, itemValuesPath } from './issue-paths';
import { listItems } from './list-ops';

type Context = { containerPath: string; defaultLanguage: string };

const issue = (severity: Issue['severity'], code: string, message: string, path: string): Issue => ({
    severity,
    code,
    message,
    path,
});

const isObject = (value: unknown): value is Record<string, unknown> =>
    typeof value === 'object' && value !== null && !Array.isArray(value);

/** The values to check, each with the language it belongs to (`undefined` for a raw value). */
const valuesByLanguage = (values: Values, field: FieldDefinition): [string | undefined, unknown][] => {
    if (!field.translatable) {
        return [[undefined, values[field.name]]];
    }

    return Object.entries(languageMap(values, field));
};

const checkText = (field: FieldDefinition, value: unknown, path: string): Issue[] => {
    if (typeof value !== 'string') {
        return [];
    }

    const limit = field.maxLength ?? Number.POSITIVE_INFINITY;
    const found: Issue[] = [];
    if (value.length > limit) {
        found.push(issue('error', 'tooLong', EDITOR_TEXT.issues.tooLong(limit), path));
    }

    if (field.kind === 'text' && /[\r\n]/.test(value)) {
        found.push(issue('error', 'singleLine', EDITOR_TEXT.issues.singleLine, path));
    }

    return found;
};

const checkImage = (value: unknown, path: string): Issue[] => {
    if (!isObject(value) || typeof value.mediaId !== 'string') {
        return [];
    }

    const alt = typeof value.alt === 'string' ? value.alt : '';
    if (alt.length > ALT_MAX_LENGTH) {
        return [issue('error', 'tooLong', EDITOR_TEXT.issues.tooLong(ALT_MAX_LENGTH), `${path}.alt`)];
    }

    return alt.trim() ? [] : [issue('warning', 'missingAlt', EDITOR_TEXT.issues.missingAlt, `${path}.alt`)];
};

const checkLink = (value: unknown, path: string): Issue[] => {
    if (!isObject(value)) {
        return [];
    }

    const found: Issue[] = [];
    if (typeof value.label !== 'string' || !value.label.trim()) {
        found.push(issue('warning', 'missingLinkLabel', EDITOR_TEXT.issues.missingLinkLabel, `${path}.label`));
    }

    const target = isObject(value.target) ? value.target : {};
    if (target.kind === 'url' && !LINK_URL_PATTERN.test(String(target.url ?? ''))) {
        found.push(issue('error', 'invalidUrl', EDITOR_TEXT.issues.invalidUrl, `${path}.target`));
    }

    return found;
};

const checkChoice = (field: FieldDefinition, value: unknown, path: string): Issue[] => {
    if (isEmptyValue(value) || field.options.length === 0) {
        return [];
    }

    const known = field.options.some((option) => option.value === value);
    return known ? [] : [issue('error', 'invalidOption', EDITOR_TEXT.issues.invalidOption, path)];
};

const checkColor = (value: unknown, path: string): Issue[] => {
    if (isEmptyValue(value) || (typeof value === 'string' && COLOR_PATTERN.test(value))) {
        return [];
    }

    return [issue('error', 'invalidColor', EDITOR_TEXT.issues.invalidColor, path)];
};

/** A step counts from `min` (or zero); a little float tolerance keeps 0.1 steps working. */
const offStep = (value: number, step: number, base: number): boolean => {
    const steps = (value - base) / step;
    return Math.abs(steps - Math.round(steps)) > 1e-9;
};

const checkNumber = (field: FieldDefinition, value: unknown, path: string): Issue[] => {
    if (isEmptyValue(value)) {
        return [];
    }

    if (typeof value !== 'number' || !Number.isFinite(value)) {
        return [issue('error', 'notANumber', EDITOR_TEXT.issues.notANumber, path)];
    }

    if (field.min !== undefined && value < field.min) {
        return [issue('error', 'number.outOfRange', EDITOR_TEXT.issues.belowMin(field.min), path)];
    }

    if (field.max !== undefined && value > field.max) {
        return [issue('error', 'number.outOfRange', EDITOR_TEXT.issues.aboveMax(field.max), path)];
    }

    // As the Admin API: a value between the steps is saved, but flagged.
    if (field.step !== undefined && field.step > 0 && offStep(value, field.step, field.min ?? 0)) {
        return [issue('warning', 'number.offStep', EDITOR_TEXT.issues.notOnStep(field.step), path)];
    }

    return [];
};

const checkValue = (field: FieldDefinition, value: unknown, path: string): Issue[] => {
    if (isTextKind(field.kind)) {
        return checkText(field, value, path);
    }

    switch (field.kind) {
        case 'image':
            return checkImage(value, path);
        case 'link':
            return checkLink(value, path);
        case 'select':
        case 'icon':
            return checkChoice(field, value, path);
        case 'color':
            return checkColor(value, path);
        case 'number':
            return checkNumber(field, value, path);
        default:
            return [];
    }
};

/** A required field needs a value in the default language (or a raw value) before publishing. */
const checkRequired = (field: FieldDefinition, values: Values, context: Context): Issue[] => {
    if (!field.required || field.kind === 'list' || field.kind === 'boolean') {
        return [];
    }

    const value = field.translatable ? languageMap(values, field)[context.defaultLanguage] : values[field.name];
    if (!isEmptyValue(value)) {
        return [];
    }

    const language = field.translatable ? context.defaultLanguage : undefined;
    return [
        issue(
            'warning',
            'required',
            EDITOR_TEXT.issues.required,
            fieldPath(context.containerPath, field.name, language),
        ),
    ];
};

const checkList = (field: FieldDefinition, values: Values, context: Context): Issue[] => {
    const items = listItems(values, field.name);
    const path = fieldPath(context.containerPath, field.name);
    const found: Issue[] = [];
    if (field.minItems !== undefined && items.length < field.minItems) {
        found.push(issue('warning', 'tooFewItems', EDITOR_TEXT.issues.tooFewItems(field.minItems), path));
    }

    if (field.maxItems !== undefined && items.length > field.maxItems) {
        found.push(issue('error', 'tooManyItems', EDITOR_TEXT.issues.tooManyItems(field.maxItems), path));
    }

    items.forEach((item, index) => {
        const itemContext = { ...context, containerPath: itemValuesPath(context.containerPath, field.name, index) };
        found.push(...validateValues(field.fields, item.values, itemContext));
    });
    return found;
};

const checkField = (field: FieldDefinition, values: Values, context: Context): Issue[] => {
    if (field.kind === 'list') {
        return checkList(field, values, context);
    }

    const perValue = valuesByLanguage(values, field).flatMap(([language, value]) =>
        checkValue(field, value, fieldPath(context.containerPath, field.name, language)),
    );
    return [...checkRequired(field, values, context), ...perValue];
};

/**
 * The admin's own checks of a values object, with the paths the Admin API uses. Errors are what a
 * save would refuse; warnings (a missing required value, a missing alt text) only block publishing.
 */
export const validateValues = (fields: readonly FieldDefinition[], values: Values, context: Context): Issue[] =>
    fields.flatMap((field) => checkField(field, values, context));
