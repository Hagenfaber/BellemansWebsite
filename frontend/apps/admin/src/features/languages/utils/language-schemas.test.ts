import { describe, expect, it } from 'vitest';
import { createLanguageSchema, renameLanguageSchema } from './language-schemas';
import { LANGUAGE_RULE_MESSAGES } from './languages-text';

const codeError = (code: string) =>
    createLanguageSchema.safeParse({ code, name: 'Français' }).error?.issues.map((issue) => issue.message);

describe('createLanguageSchema', () => {
    it('accepts the codes the Admin API accepts', () => {
        for (const code of ['fr', 'nl', 'gsw', 'nl-BE', 'pt-BR']) {
            expect(codeError(code)).toBeUndefined();
        }
    });

    it('refuses other codes with the Dutch explanation', () => {
        for (const code of ['FR', 'f', 'fran', 'nl-be', 'nl_BE', 'nl-BEL']) {
            expect(codeError(code)).toEqual([LANGUAGE_RULE_MESSAGES.codeInvalid]);
        }
    });

    it('asks for a code when there is none', () => {
        expect(codeError('')).toContain(LANGUAGE_RULE_MESSAGES.codeRequired);
    });

    it('trims what it sends', () => {
        expect(createLanguageSchema.parse({ code: ' fr ', name: ' Français ' })).toEqual({
            code: 'fr',
            name: 'Français',
        });
    });
});

describe('renameLanguageSchema', () => {
    it('requires a name of at most 100 characters', () => {
        expect(renameLanguageSchema.safeParse({ name: '   ' }).error?.issues[0]?.message).toBe(
            LANGUAGE_RULE_MESSAGES.nameRequired,
        );
        expect(renameLanguageSchema.safeParse({ name: 'a'.repeat(101) }).error?.issues[0]?.message).toBe(
            LANGUAGE_RULE_MESSAGES.nameTooLong,
        );
        expect(renameLanguageSchema.safeParse({ name: 'a'.repeat(100) }).success).toBe(true);
    });
});
