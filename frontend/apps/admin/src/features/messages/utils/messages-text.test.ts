import { describe, expect, it } from 'vitest';
import { MESSAGES_TEXT } from './messages-text';

describe('MESSAGES_TEXT.alert', () => {
    it('counts failed messages in the singular and the plural', () => {
        expect(MESSAGES_TEXT.alert.failed(1)).toBe('1 bericht kon niet verzonden worden');
        expect(MESSAGES_TEXT.alert.failed(3)).toBe('3 berichten konden niet verzonden worden');
    });

    it('counts waiting messages in the singular and the plural', () => {
        expect(MESSAGES_TEXT.alert.pending(1)).toBe('1 bericht wacht nog op verzending.');
        expect(MESSAGES_TEXT.alert.pending(2)).toBe('2 berichten wachten nog op verzending.');
    });
});
