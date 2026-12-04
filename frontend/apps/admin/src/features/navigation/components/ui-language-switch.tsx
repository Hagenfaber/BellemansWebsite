import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@brickhouse/ui/ui/select';
import { Languages } from 'lucide-react';
import { storeUiLocale, UI_LOCALES, type UiLocale, uiLocale } from '@/lib/i18n';
import { APP_TEXT } from '@/lib/ui-text';

/**
 * The admin's own language, remembered in this browser. The page reloads, so every text, date and
 * number follows at once; the site's content languages are not affected.
 */
export const UiLanguageSwitch = () => (
    <Select
        value={uiLocale()}
        onValueChange={(locale) => {
            storeUiLocale(locale as UiLocale);
            window.location.reload();
        }}
    >
        <SelectTrigger
            aria-label={APP_TEXT.uiLanguage.label}
            className="h-8 w-auto gap-1.5 border-primary-foreground/30 bg-transparent text-primary-foreground focus-visible:ring-accent"
        >
            <Languages className="size-4" aria-hidden="true" />
            <SelectValue />
        </SelectTrigger>
        <SelectContent>
            {UI_LOCALES.map((locale) => (
                <SelectItem key={locale} value={locale} lang={locale}>
                    {APP_TEXT.uiLanguage.names[locale]}
                </SelectItem>
            ))}
        </SelectContent>
    </Select>
);
