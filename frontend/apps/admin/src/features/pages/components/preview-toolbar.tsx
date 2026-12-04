import { Button } from '@brickhouse/ui/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@brickhouse/ui/ui/select';
import { cn } from '@brickhouse/ui/utils';
import { ExternalLink, Monitor, Smartphone, Tablet } from 'lucide-react';
import { PREVIEW_DEVICES, type PreviewDevice } from '../utils/builder-search';
import { PAGES_TEXT } from '../utils/pages-text';

type PreviewToolbarProps = {
    device: PreviewDevice;
    onDevice: (device: PreviewDevice) => void;
    language: string;
    languages: { code: string; name: string }[];
    onLanguage: (language: string) => void;
    openUrl: string | undefined;
};

const ICONS = { mobile: Smartphone, tablet: Tablet, desktop: Monitor } as const;

export const PreviewToolbar = ({ device, onDevice, language, languages, onLanguage, openUrl }: PreviewToolbarProps) => {
    const text = PAGES_TEXT.preview;

    return (
        <div className="flex flex-wrap items-center justify-between gap-2">
            <fieldset className="inline-flex rounded-md border border-input p-0.5">
                <legend className="sr-only">{text.device}</legend>
                {PREVIEW_DEVICES.map((option) => {
                    const Icon = ICONS[option];
                    return (
                        <button
                            key={option}
                            type="button"
                            aria-pressed={device === option}
                            aria-label={text.devices[option]}
                            title={text.devices[option]}
                            onClick={() => onDevice(option)}
                            className={cn(
                                'rounded p-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                                device === option
                                    ? 'bg-primary text-primary-foreground'
                                    : 'text-muted-foreground hover:bg-muted',
                            )}
                        >
                            <Icon className="size-4" aria-hidden="true" />
                        </button>
                    );
                })}
            </fieldset>
            <div className="flex items-center gap-2">
                {languages.length > 1 && (
                    <Select value={language} onValueChange={onLanguage}>
                        <SelectTrigger aria-label={text.language} className="h-8 w-36">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {languages.map((option) => (
                                <SelectItem key={option.code} value={option.code}>
                                    {option.name}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                )}
                {openUrl && (
                    <Button asChild variant="ghost" size="icon" className="size-8">
                        <a
                            href={openUrl}
                            target="_blank"
                            rel="noreferrer"
                            aria-label={text.openInTab}
                            title={text.openInTab}
                        >
                            <ExternalLink aria-hidden="true" />
                        </a>
                    </Button>
                )}
            </div>
        </div>
    );
};
