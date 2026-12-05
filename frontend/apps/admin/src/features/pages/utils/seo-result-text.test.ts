import { describe, expect, it } from 'vitest';
import { parseResultText } from './seo-result-text';

describe('parseResultText', () => {
    it('keeps text and https links from a Yoast message', () => {
        expect(
            parseResultText(
                "<a href='https://yoa.st/33v' target='_blank'>Keyphrase dichtheid</a>: 2 keer &amp; meer. <a href='https://yoa.st/33w' target='_blank'>Optimaliseer niet te veel</a>!",
            ),
        ).toEqual([
            { kind: 'link', href: 'https://yoa.st/33v', text: 'Keyphrase dichtheid' },
            { kind: 'text', text: ': 2 keer & meer. ' },
            { kind: 'link', href: 'https://yoa.st/33w', text: 'Optimaliseer niet te veel' },
            { kind: 'text', text: '!' },
        ]);
    });

    it('drops every other tag and non-https links, keeping their text', () => {
        expect(
            parseResultText(
                '<strong>Let op</strong>: <a href="javascript:alert(1)">klik</a> <a href="http://x.be">hier</a><img src=x onerror=alert(1)>&lt;b&gt;',
            ),
        ).toEqual([{ kind: 'text', text: 'Let op: klik hier<b>' }]);
    });
});
