import { parse as nodeParse } from 'node:url';
import { describe, expect, it } from 'vitest';
import { parse } from './url-shim';

const fields = ({
    protocol,
    hostname,
    hash,
}: {
    protocol: string | null;
    hostname: string | null;
    hash: string | null;
}) => ({
    protocol,
    hostname,
    hash,
});

describe('url-shim parse', () => {
    it.each([
        'https://BuildYourEdge.be/over?x=1#top',
        'http://localhost:3000/',
        '/contact',
        '/contact#form',
        '#top',
        'over-ons',
    ])('reads %s the way Node does', (input) => {
        expect(fields(parse(input))).toEqual(fields(nodeParse(input)));
    });

    it('gives the scheme of other links, which yoastseo counts as neither internal nor external', () => {
        expect(parse('mailto:info@example.be').protocol).toBe('mailto:');
        expect(parse('tel:+3212345678').protocol).toBe('tel:');
    });

    it('reads a host after // only when asked to', () => {
        expect(fields(parse('//cdn.example.be/a', false, true))).toEqual(
            fields(nodeParse('//cdn.example.be/a', false, true)),
        );
        expect(parse('//cdn.example.be/a').hostname).toBeNull();
    });
});
