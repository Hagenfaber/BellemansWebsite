import { Badge } from '@brickhouse/ui/ui/badge';
import type { Language } from '../types';
import { LANGUAGES_TEXT } from '../utils/languages-text';

type LanguageStatusBadgesProps = {
    language: Pick<Language, 'isDefault' | 'isPublished'>;
};

/** "Standaard" for the default language, and whether the language is published. */
export const LanguageStatusBadges = ({ language }: LanguageStatusBadgesProps) => (
    <span className="inline-flex flex-wrap gap-1.5">
        {language.isDefault && <Badge>{LANGUAGES_TEXT.badges.default}</Badge>}
        {language.isPublished && <Badge variant="accent">{LANGUAGES_TEXT.badges.published}</Badge>}
        {!language.isPublished && <Badge variant="muted">{LANGUAGES_TEXT.badges.unpublished}</Badge>}
    </span>
);
