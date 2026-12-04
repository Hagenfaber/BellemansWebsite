import { z } from 'zod';
import type { CreateLanguageRequest } from '../types';
import { LANGUAGE_CODE_PATTERN, LANGUAGE_NAME_MAX_LENGTH } from './language-rules';
import { LANGUAGE_RULE_MESSAGES } from './languages-text';

const languageNameSchema = z
    .string()
    .trim()
    .min(1, LANGUAGE_RULE_MESSAGES.nameRequired)
    .max(LANGUAGE_NAME_MAX_LENGTH, LANGUAGE_RULE_MESSAGES.nameTooLong);

/** A new language: the same rules the Admin API applies, so most mistakes never reach it. */
export const createLanguageSchema = z.object({
    code: z
        .string()
        .trim()
        .min(1, LANGUAGE_RULE_MESSAGES.codeRequired)
        .regex(LANGUAGE_CODE_PATTERN, LANGUAGE_RULE_MESSAGES.codeInvalid),
    name: languageNameSchema,
}) satisfies z.ZodType<CreateLanguageRequest>;

export type CreateLanguageInput = z.infer<typeof createLanguageSchema>;

export const renameLanguageSchema = z.object({ name: languageNameSchema });

export type RenameLanguageInput = z.infer<typeof renameLanguageSchema>;
