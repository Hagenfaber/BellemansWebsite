import type { ArticleBlock } from './section-readers';

export type ArticleRow =
    | { kind: 'block'; block: ArticleBlock }
    | { kind: 'columns'; id: string; blocks: ArticleBlock[] };

const appendColumn = (rows: ArticleRow[], block: ArticleBlock): ArticleRow[] => {
    const last = rows.at(-1);
    if (last?.kind === 'columns') {
        return [...rows.slice(0, -1), { ...last, blocks: [...last.blocks, block] }];
    }

    return [...rows, { kind: 'columns', id: block.id, blocks: [block] }];
};

/** Consecutive `column` blocks share one row (a two-column grid); every other block is a row of its own. */
export const groupArticleRows = (blocks: readonly ArticleBlock[]): ArticleRow[] =>
    blocks.reduce<ArticleRow[]>((rows, block) => {
        if (block.style === 'column') {
            return appendColumn(rows, block);
        }

        return [...rows, { kind: 'block', block }];
    }, []);
