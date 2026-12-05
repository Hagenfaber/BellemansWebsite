import { describe, expect, it } from 'vitest';
import { previewRequest } from './preview-request';

describe('previewRequest', () => {
    it('asks for the draft with its kind', () => {
        expect(previewRequest('autoReply', { subject: 'Dag {{name}}', html: '<p>Hallo</p>' })).toEqual({
            kind: 'autoReply',
            subject: 'Dag {{name}}',
            html: '<p>Hallo</p>',
        });
    });

    it('asks nothing while the subject or the html is still blank', () => {
        expect(previewRequest('notification', { subject: '  ', html: '<p>Hallo</p>' })).toBeUndefined();
        expect(previewRequest('notification', { subject: 'Onderwerp', html: '\n' })).toBeUndefined();
    });
});
