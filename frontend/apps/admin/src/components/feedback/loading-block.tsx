import { Skeleton } from '@brickhouse/ui/ui/skeleton';
import { APP_TEXT } from '@/lib/ui-text';

type LoadingBlockProps = {
    rows?: number;
};

/** Placeholder rows while a list loads; announced once to screen readers. */
export const LoadingBlock = ({ rows = 3 }: LoadingBlockProps) => (
    <div role="status" className="space-y-3">
        <span className="sr-only">{APP_TEXT.common.loading}</span>
        {Array.from({ length: rows }, (_, index) => (
            <Skeleton key={index} className="h-16 w-full" />
        ))}
    </div>
);
