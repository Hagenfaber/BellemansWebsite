import { Button } from '@brickhouse/ui/ui/button';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { MESSAGES_TEXT } from '../utils/messages-text';
import { type PageState, pageRangeText } from '../utils/pagination';

type MessagesPaginationProps = {
    page: PageState;
    onSkipChange: (skip: number) => void;
};

/** "1–25 van 87" with Vorige and Volgende. */
export const MessagesPagination = ({ page, onSkipChange }: MessagesPaginationProps) => {
    const text = MESSAGES_TEXT.pagination;

    return (
        <nav aria-label={text.label} className="flex flex-wrap items-center justify-between gap-3 px-1 pt-2">
            <p aria-live="polite" className="text-sm text-muted-foreground">
                {pageRangeText(page)}
            </p>
            <div className="flex gap-2">
                <Button
                    variant="outline"
                    size="sm"
                    disabled={!page.hasPrevious}
                    onClick={() => onSkipChange(page.previousSkip)}
                >
                    <ChevronLeft aria-hidden="true" />
                    {text.previous}
                </Button>
                <Button
                    variant="outline"
                    size="sm"
                    disabled={!page.hasNext}
                    onClick={() => onSkipChange(page.nextSkip)}
                >
                    {text.next}
                    <ChevronRight aria-hidden="true" />
                </Button>
            </div>
        </nav>
    );
};
