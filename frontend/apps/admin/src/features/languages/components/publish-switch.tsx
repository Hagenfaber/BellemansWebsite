import { Switch } from '@brickhouse/ui/ui/switch';
import { useId } from 'react';
import { usePublishToggle } from '../hooks/use-publish-toggle';
import type { Language } from '../types';
import { LANGUAGES_TEXT } from '../utils/languages-text';

type PublishSwitchProps = {
    language: Language;
};

/** Publishes or unpublishes a language. The default language is always published, so it is locked. */
export const PublishSwitch = ({ language }: PublishSwitchProps) => {
    const { toggle, isPending } = usePublishToggle(language);
    const hintId = useId();

    return (
        <div className="flex items-center gap-2">
            <Switch
                checked={language.isPublished}
                onCheckedChange={toggle}
                disabled={language.isDefault || isPending}
                aria-label={LANGUAGES_TEXT.publish.label(language.name)}
                aria-describedby={language.isDefault ? hintId : undefined}
            />
            {language.isDefault && (
                <span id={hintId} className="max-w-36 text-xs text-muted-foreground">
                    {LANGUAGES_TEXT.publish.defaultAlwaysPublished}
                </span>
            )}
        </div>
    );
};
