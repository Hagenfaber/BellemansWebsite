import type { ContentModel, FieldDefinition } from '@/features/content-model/types';
import { findSectionType } from '@/features/content-model/utils';
import type { PageLocalized, Section, Values } from '@/features/editor/types';
import { asImageValue, effectiveFieldValue, listItems } from '@/features/editor/utils';
import { PAGES_TEXT } from './pages-text';

/** What Google shows of a title and a description, roughly; the checks and the snippet use the same limits. */
export const SEO_LIMITS = {
    titleMin: 30,
    titleMax: 60,
    descriptionMin: 70,
    descriptionMax: 160,
} as const;

export type SeoCheck = { severity: 'warning' | 'info'; message: string };

type LanguageContext = { language: string; defaultLanguage: string };

const imageFieldsMissingAlt = (
    fields: readonly FieldDefinition[],
    values: Values,
    context: LanguageContext,
    where: string,
): string[] =>
    fields.flatMap((field) => {
        if (field.kind === 'list') {
            return listItems(values, field.name).flatMap((item, index) =>
                imageFieldsMissingAlt(
                    field.fields,
                    item.values,
                    context,
                    `${where} · ${field.itemLabel ?? field.label} ${index + 1}`,
                ),
            );
        }

        if (field.kind !== 'image') {
            return [];
        }

        const image = asImageValue(effectiveFieldValue(values, field, context.language, context.defaultLanguage));
        return image && !image.alt.trim() ? [`${where} · ${field.label}`] : [];
    });

/** The visible images without an alt text in this language (after fallback), as "Sectie · Veld". */
export const missingAltTexts = (
    sections: readonly Section[],
    model: ContentModel,
    context: LanguageContext,
): string[] =>
    sections
        .filter((section) => !section.hidden)
        .flatMap((section) => {
            const type = findSectionType(model, section.type);
            return type ? imageFieldsMissingAlt(type.fields, section.values, context, type.label) : [];
        });

const lengthCheck = (
    text: string,
    min: number,
    max: number,
    messages: { missing: string; short: string; long: string },
): SeoCheck[] => {
    const length = text.trim().length;
    if (length === 0) {
        return [{ severity: 'warning', message: messages.missing }];
    }

    if (length < min) {
        return [{ severity: 'info', message: messages.short }];
    }

    return length > max ? [{ severity: 'warning', message: messages.long }] : [];
};

type SeoInput = LanguageContext & {
    localized: PageLocalized | undefined;
    sections: readonly Section[];
    model: ContentModel;
};

/** The SEO panel's checks for one language: snippet lengths, alt texts, visibility and the share image. */
export const seoChecks = ({ localized, sections, model, language, defaultLanguage }: SeoInput): SeoCheck[] => {
    const text = PAGES_TEXT.seoChecks;
    const checks: SeoCheck[] = [];
    if (!localized?.published) {
        checks.push({ severity: 'info', message: text.notPublished });
    }

    checks.push(
        ...lengthCheck(localized?.metaTitle ?? '', SEO_LIMITS.titleMin, SEO_LIMITS.titleMax, {
            missing: text.titleMissing,
            short: text.titleShort,
            long: text.titleLong,
        }),
        ...lengthCheck(localized?.metaDescription ?? '', SEO_LIMITS.descriptionMin, SEO_LIMITS.descriptionMax, {
            missing: text.descriptionMissing,
            short: text.descriptionShort,
            long: text.descriptionLong,
        }),
        ...missingAltTexts(sections, model, { language, defaultLanguage }).map((where) => ({
            severity: 'warning' as const,
            message: text.missingAlt(where),
        })),
    );
    if (localized?.noIndex) {
        checks.push({ severity: 'info', message: text.noIndex });
    }

    if (!localized?.ogImage) {
        checks.push({ severity: 'info', message: text.ogImageMissing });
    }

    return checks;
};

/** Cuts a text the way Google does in a snippet: at a word, with an ellipsis. */
export const truncateForSnippet = (text: string, max: number): string => {
    const trimmed = text.trim();
    if (trimmed.length <= max) {
        return trimmed;
    }

    const cut = trimmed.slice(0, max - 1);
    const lastSpace = cut.lastIndexOf(' ');
    return `${(lastSpace > max / 2 ? cut.slice(0, lastSpace) : cut).trimEnd()}…`;
};
