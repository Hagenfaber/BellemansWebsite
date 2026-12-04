import { Button } from '@brickhouse/ui/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@brickhouse/ui/ui/dialog';
import { Pencil } from 'lucide-react';
import { useState } from 'react';
import { APP_TEXT } from '@/lib/ui-text';
import { useRenameLanguage } from '../hooks/use-rename-language';
import type { Language } from '../types';
import { LANGUAGES_TEXT } from '../utils/languages-text';
import { RenameLanguageForm } from './rename-language-form';

type RenameLanguageDialogProps = {
    language: Language;
};

export const RenameLanguageDialog = ({ language }: RenameLanguageDialogProps) => {
    const [open, setOpen] = useState(false);
    const { submit, serverErrors, clearServerErrors } = useRenameLanguage(language, () => setOpen(false));
    const text = LANGUAGES_TEXT.rename;

    const changeOpen = (next: boolean) => {
        clearServerErrors();
        setOpen(next);
    };

    return (
        <Dialog open={open} onOpenChange={changeOpen}>
            <DialogTrigger asChild>
                <Button variant="outline" size="sm" aria-label={text.open(language.name)}>
                    <Pencil aria-hidden="true" />
                    {text.action}
                </Button>
            </DialogTrigger>
            <DialogContent closeLabel={APP_TEXT.common.close} aria-describedby={undefined}>
                <DialogHeader>
                    <DialogTitle>{text.title(language.code)}</DialogTitle>
                </DialogHeader>
                <RenameLanguageForm
                    name={language.name}
                    onSubmit={submit}
                    serverErrors={serverErrors}
                    onEdit={clearServerErrors}
                    onCancel={() => changeOpen(false)}
                />
            </DialogContent>
        </Dialog>
    );
};
