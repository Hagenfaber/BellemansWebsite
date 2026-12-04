import { Table, TableBody, TableCaption, TableHead, TableHeader, TableRow } from '@brickhouse/ui/ui/table';
import type { Language } from '../types';
import { LANGUAGES_TEXT } from '../utils/languages-text';
import { LanguageRow } from './language-row';

type LanguagesTableProps = {
    languages: Language[];
};

export const LanguagesTable = ({ languages }: LanguagesTableProps) => {
    const text = LANGUAGES_TEXT.table;
    const defaultLanguageName = languages.find((language) => language.isDefault)?.name ?? '';

    return (
        <Table>
            <TableCaption className="sr-only">{text.caption}</TableCaption>
            <TableHeader>
                <TableRow>
                    <TableHead scope="col">{text.language}</TableHead>
                    <TableHead scope="col">{text.published}</TableHead>
                    <TableHead scope="col">{text.progress}</TableHead>
                    <TableHead scope="col" className="text-right">
                        {text.actions}
                    </TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {languages.map((language) => (
                    <LanguageRow key={language.code} language={language} defaultLanguageName={defaultLanguageName} />
                ))}
            </TableBody>
        </Table>
    );
};
