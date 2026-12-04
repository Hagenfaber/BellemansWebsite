import { useState } from 'react';
import type { Redirect } from '../types';
import { filterRedirects } from '../utils/filter-redirects';
import { REDIRECTS_TEXT } from '../utils/redirects-text';
import { RedirectSearch } from './redirect-search';
import { RedirectsTable } from './redirects-table';

type RedirectsOverviewProps = {
    redirects: Redirect[];
    /** The moment relative times are measured from. */
    now: number;
};

/** The search and the table, with what to say when there is nothing (yet, or for this search). */
export const RedirectsOverview = ({ redirects, now }: RedirectsOverviewProps) => {
    const [search, setSearch] = useState('');
    const shown = filterRedirects(redirects, search);

    if (redirects.length === 0) {
        return <p className="px-3 py-6 text-sm text-muted-foreground">{REDIRECTS_TEXT.empty.none}</p>;
    }

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-3 px-3 pt-3">
                <RedirectSearch value={search} onChange={setSearch} />
                <p role="status" className="text-sm text-muted-foreground">
                    {REDIRECTS_TEXT.search.summary(shown.length, redirects.length)}
                </p>
            </div>
            {shown.length > 0 && <RedirectsTable redirects={shown} now={now} />}
            {shown.length === 0 && (
                <p className="px-3 pb-6 text-sm text-muted-foreground">{REDIRECTS_TEXT.empty.noMatch(search.trim())}</p>
            )}
        </div>
    );
};
