import { Progress } from '@brickhouse/ui/ui/progress';
import type { Language } from '../types';
import { LANGUAGES_TEXT } from '../utils/languages-text';
import { translationProgress } from '../utils/translation-progress';

type TranslationProgressBarProps = {
    language: Pick<Language, 'name' | 'translatedCount' | 'totalCount'>;
};

/** How far the language is translated, as a bar and as "3 van 6 pagina's vertaald (50%)". */
export const TranslationProgressBar = ({ language }: TranslationProgressBarProps) => {
    const progress = translationProgress(language);

    return (
        <div className="grid gap-1.5">
            <Progress
                value={progress.percent}
                aria-label={LANGUAGES_TEXT.progress.label(language.name)}
                indicatorClassName={progress.complete ? 'bg-accent' : undefined}
            />
            <span className="text-xs text-muted-foreground">
                {LANGUAGES_TEXT.progress.summary(progress.translated, progress.total, progress.percent)}
            </span>
        </div>
    );
};
