import { createFileRoute } from '@tanstack/react-router';
import { GlobalsScreenPage } from '@/features/globals/components';
import { GLOBALS_TEXT } from '@/features/globals/utils';
import { APP_TEXT } from '@/lib/ui-text';

export const Route = createFileRoute('/_authenticated/globals/theme')({
    head: () => ({ meta: [{ title: APP_TEXT.documentTitle(GLOBALS_TEXT.screens.theme.title) }] }),
    component: () => <GlobalsScreenPage screen="theme" />,
});
