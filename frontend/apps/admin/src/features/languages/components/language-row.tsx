import { Badge } from '@brickhouse/ui/ui/badge';
import { TableCell, TableRow } from '@brickhouse/ui/ui/table';
import type { Language } from '../types';
import { LANGUAGES_TEXT } from '../utils/languages-text';
import { DeleteLanguageDialog } from './delete-language-dialog';
import { PublishSwitch } from './publish-switch';
import { RenameLanguageDialog } from './rename-language-dialog';
import { SetDefaultLanguageDialog } from './set-default-language-dialog';
import { TranslationProgressBar } from './translation-progress-bar';

type LanguageRowProps = {
    language: Language;
    defaultLanguageName: string;
};

export const LanguageRow = ({ language, defaultLanguageName }: LanguageRowProps) => (
    <TableRow>
        <TableCell>
            <div className="flex items-center gap-2">
                <span className="font-medium text-primary">{language.name}</span>
                {language.isDefault && <Badge>{LANGUAGES_TEXT.badges.default}</Badge>}
            </div>
            <code className="text-xs text-muted-foreground">{language.code}</code>
        </TableCell>
        <TableCell>
            <PublishSwitch language={language} />
        </TableCell>
        <TableCell className="min-w-44">
            <TranslationProgressBar language={language} />
        </TableCell>
        <TableCell>
            <div className="flex justify-end gap-2 whitespace-nowrap">
                <RenameLanguageDialog language={language} />
                {!language.isDefault && (
                    <SetDefaultLanguageDialog language={language} currentDefaultName={defaultLanguageName} />
                )}
                <DeleteLanguageDialog language={language} />
            </div>
        </TableCell>
    </TableRow>
);
