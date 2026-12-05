import { describe, expect, it } from 'vitest';
import { groupArticleRows } from './article-rows';
import type { ArticleBlock } from './section-readers';

const block = (id: string, style: ArticleBlock['style']): ArticleBlock => ({
    id,
    style,
    title: '',
    body: id,
    caption: '',
    image: undefined,
});

describe('groupArticleRows', () => {
    it('puts consecutive column blocks in one row and keeps the rest single', () => {
        const rows = groupArticleRows([
            block('a', 'paragraph'),
            block('b', 'column'),
            block('c', 'column'),
            block('d', 'quote'),
        ]);
        expect(
            rows.map((row) => (row.kind === 'block' ? row.block.id : row.blocks.map((b) => b.id).join('+'))),
        ).toEqual(['a', 'b+c', 'd']);
    });

    it('starts a new column row after another block', () => {
        const rows = groupArticleRows([block('a', 'column'), block('b', 'card'), block('c', 'column')]);
        expect(rows.map((row) => row.kind)).toEqual(['columns', 'block', 'columns']);
    });

    it('is empty without blocks', () => {
        expect(groupArticleRows([])).toEqual([]);
    });
});
