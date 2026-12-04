import { Input } from '@brickhouse/ui/ui/input';
import { Label } from '@brickhouse/ui/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@brickhouse/ui/ui/select';
import { cn } from '@brickhouse/ui/utils';
import { useEditorContext } from '../context/editor-context';
import type { LinkTarget } from '../types';
import { EDITOR_TEXT } from '../utils/editor-text';

type LinkTargetEditorProps = {
    id: string;
    target: LinkTarget;
    onChange: (target: LinkTarget) => void;
    invalid: boolean;
};

const KINDS = [
    { kind: 'page', label: EDITOR_TEXT.link.page },
    { kind: 'url', label: EDITOR_TEXT.link.url },
] as const;

/** Where a link goes: a page of the site (follows its slug in every language) or a typed address. */
export const LinkTargetEditor = ({ id, target, onChange, invalid }: LinkTargetEditorProps) => {
    const { pageOptions } = useEditorContext();

    const switchKind = (kind: LinkTarget['kind']) => {
        if (kind === target.kind) {
            return;
        }

        onChange(kind === 'page' ? { kind: 'page', pageId: pageOptions[0]?.id ?? '' } : { kind: 'url', url: '' });
    };

    return (
        <fieldset className="grid gap-2">
            <legend className="mb-1 text-sm font-medium">{EDITOR_TEXT.link.target}</legend>
            <div className="inline-flex w-fit rounded-md border border-input p-0.5">
                {KINDS.map(({ kind, label }) => (
                    <button
                        key={kind}
                        type="button"
                        aria-pressed={target.kind === kind}
                        onClick={() => switchKind(kind)}
                        className={cn(
                            'rounded px-3 py-1 text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                            target.kind === kind
                                ? 'bg-primary text-primary-foreground'
                                : 'text-primary hover:bg-primary/5',
                        )}
                    >
                        {label}
                    </button>
                ))}
            </div>
            {target.kind === 'page' ? (
                <Select
                    value={target.pageId || undefined}
                    onValueChange={(pageId) => onChange({ kind: 'page', pageId })}
                >
                    <SelectTrigger
                        id={id}
                        aria-label={EDITOR_TEXT.link.choosePage}
                        aria-invalid={invalid}
                        className="sm:w-72"
                    >
                        <SelectValue placeholder={EDITOR_TEXT.link.choosePage} />
                    </SelectTrigger>
                    <SelectContent>
                        {pageOptions.map((page) => (
                            <SelectItem key={page.id} value={page.id}>
                                {page.label}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            ) : (
                <>
                    <Label htmlFor={id} className="sr-only">
                        {EDITOR_TEXT.link.url}
                    </Label>
                    <Input
                        id={id}
                        value={target.url}
                        placeholder={EDITOR_TEXT.link.urlPlaceholder}
                        aria-invalid={invalid}
                        onChange={(event) => onChange({ kind: 'url', url: event.target.value })}
                        className="bg-card"
                    />
                </>
            )}
        </fieldset>
    );
};
