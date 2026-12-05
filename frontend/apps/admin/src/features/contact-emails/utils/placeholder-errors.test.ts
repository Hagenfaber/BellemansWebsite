import { describe, expect, it } from 'vitest';
import { placeholderErrors, unknownPlaceholders } from './placeholder-errors';

const KNOWN = ['name', 'email', 'phone', 'message', 'time', 'page', 'language'];

describe('unknownPlaceholders', () => {
    it('finds placeholders the API does not know, as written', () => {
        expect(unknownPlaceholders('Dag {{ naam }}, {{name}} {{Email}}', KNOWN)).toEqual(['{{ naam }}', '{{Email}}']);
    });

    it('allows whitespace inside the braces of a known placeholder', () => {
        expect(unknownPlaceholders('Dag {{ name }}, {{message}}', KNOWN)).toEqual([]);
    });

    it('names each unknown placeholder once', () => {
        expect(unknownPlaceholders('{{x}} en {{x}}', KNOWN)).toEqual(['{{x}}']);
    });
});

describe('placeholderErrors', () => {
    it('puts a Dutch error naming the placeholder on the field that uses it', () => {
        const errors = placeholderErrors({ subject: 'Van {{naam}}', html: '<p>{{message}}</p>' }, KNOWN);

        expect(Object.keys(errors)).toEqual(['subject']);
        expect(errors.subject).toMatch(/^Onbekend veld: \{\{naam\}\}\. Gebruik \{\{name\}\}, \{\{email\}\}/);
    });

    it('accepts placeholders that the API lists with their braces', () => {
        expect(placeholderErrors({ subject: '{{name}}', html: '{{ page }}' }, ['{{name}}', '{{page}}'])).toEqual({});
    });

    it('is empty for a template without unknown placeholders', () => {
        expect(placeholderErrors({ subject: '', html: '' }, KNOWN)).toEqual({});
    });
});
