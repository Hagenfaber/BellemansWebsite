import { describe, expect, it } from 'vitest';
import { parseFields } from '@/features/content-model/utils';
import { groupFields } from './field-groups';

const fields = (...names: string[]) => parseFields(names.map((name) => ({ name, kind: 'text', label: name })));

const shape = (names: string[]) =>
    groupFields(fields(...names)).map((group) =>
        group.kind === 'collapsed'
            ? `[${group.label}: ${group.fields.map((f) => f.name).join(',')}]`
            : group.fields.map((f) => f.name).join(','),
    );

describe('groupFields', () => {
    it('gathers the *Error fields into one collapsed group at the place of the first', () => {
        expect(
            shape([
                'nameLabel',
                'nameRequiredError',
                'emailLabel',
                'emailInvalidError',
                'submitLabel',
                'invalidFieldError',
            ]),
        ).toEqual([
            'nameLabel',
            '[Foutmeldingen: nameRequiredError,emailInvalidError,invalidFieldError]',
            'emailLabel,submitLabel',
        ]);
    });

    it('leaves a single matching field inline', () => {
        expect(shape(['title', 'invalidFieldError', 'body'])).toEqual(['title,invalidFieldError,body']);
    });

    it('keeps a form without matches as one group', () => {
        expect(shape(['title', 'subtitle'])).toEqual(['title,subtitle']);
        expect(groupFields([])).toEqual([]);
    });
});
