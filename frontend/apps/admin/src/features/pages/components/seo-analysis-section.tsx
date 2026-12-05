import { cn } from '@brickhouse/ui/utils';
import { ChevronRight } from 'lucide-react';
import type { ResultRating } from 'yoastseo/contract';
import type { SeoAnalysisGroup, SeoAnalysisResult } from '../analysis';
import { PAGES_TEXT } from '../utils/pages-text';
import { SeoResultText } from './seo-result-text';

const DOT_COLOURS: Record<ResultRating, string> = {
    error: 'bg-red-600',
    bad: 'bg-red-600',
    ok: 'bg-amber-500',
    good: 'bg-green-600',
    feedback: 'bg-muted-foreground',
};

const TrafficLight = ({ rating, className }: { rating: ResultRating; className?: string }) => (
    <span
        aria-hidden="true"
        className={cn('inline-block size-2.5 shrink-0 rounded-full', DOT_COLOURS[rating], className)}
    />
);

const ResultList = ({ results }: { results: readonly SeoAnalysisResult[] }) => (
    <ul className="grid gap-1.5">
        {results.map((result, index) => (
            // An assessment that fails reports a generic identifier, so the position keeps keys unique.
            <li key={`${result.identifier}-${index}`} className="flex items-start gap-2 text-sm">
                <TrafficLight rating={result.rating} className="mt-1.5" />
                <SeoResultText html={result.text} />
            </li>
        ))}
    </ul>
);

type SeoAnalysisSectionProps = {
    id: string;
    label: string;
    group: SeoAnalysisGroup;
};

/** One half of the analysis: its overall traffic light, the findings to act on, and the good ones folded away. */
export const SeoAnalysisSection = ({ id, label, group }: SeoAnalysisSectionProps) => {
    const text = PAGES_TEXT.analysis;
    const good = group.results.filter((result) => result.rating === 'good');
    const toImprove = group.results.filter((result) => result.rating !== 'good');

    return (
        <section aria-labelledby={id} className="grid gap-2">
            <h4 id={id} className="flex items-center gap-2 text-sm font-medium">
                <TrafficLight rating={group.rating} />
                {text.overall(label, text.ratings[group.rating])}
            </h4>
            {group.results.length === 0 && <p className="text-sm text-muted-foreground">{text.noResults}</p>}
            {toImprove.length > 0 && <ResultList results={toImprove} />}
            {good.length > 0 && (
                <details className="group">
                    <summary className="flex cursor-pointer list-none items-center gap-1 text-sm text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
                        <ChevronRight className="size-4 transition-transform group-open:rotate-90" aria-hidden="true" />
                        {text.goodResults(good.length)}
                    </summary>
                    <div className="mt-1.5">
                        <ResultList results={good} />
                    </div>
                </details>
            )}
        </section>
    );
};
