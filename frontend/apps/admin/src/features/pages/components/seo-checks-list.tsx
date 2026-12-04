import { AlertTriangle, CheckCircle2, Info } from 'lucide-react';
import { PAGES_TEXT } from '../utils/pages-text';
import type { SeoCheck } from '../utils/seo-checks';

type SeoChecksListProps = {
    checks: readonly SeoCheck[];
};

export const SeoChecksList = ({ checks }: SeoChecksListProps) => (
    <section aria-labelledby="seo-checks" className="grid gap-2">
        <h3 id="seo-checks" className="text-sm font-semibold text-primary">
            {PAGES_TEXT.seo.checks}
        </h3>
        {checks.length === 0 && (
            <p className="flex items-center gap-2 text-sm text-primary">
                <CheckCircle2 className="size-4" aria-hidden="true" />
                {PAGES_TEXT.seo.allGood}
            </p>
        )}
        <ul className="grid gap-1.5">
            {checks.map((check) => {
                const Icon = check.severity === 'warning' ? AlertTriangle : Info;
                return (
                    <li key={check.message} className="flex items-start gap-2 text-sm">
                        <Icon
                            className={
                                check.severity === 'warning'
                                    ? 'mt-0.5 size-4 shrink-0 text-amber-600'
                                    : 'mt-0.5 size-4 shrink-0 text-muted-foreground'
                            }
                            aria-hidden="true"
                        />
                        {check.message}
                    </li>
                );
            })}
        </ul>
    </section>
);
