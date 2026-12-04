import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@brickhouse/ui/ui/dialog';
import { Input } from '@brickhouse/ui/ui/input';
import { DynamicIcon, type IconName } from 'lucide-react/dynamic';
import { useState } from 'react';
import type { SectionTypeDefinition } from '@/features/content-model/types';
import { CONTENT_MODEL_TEXT, groupSectionTypes, matchesSectionSearch } from '@/features/content-model/utils';
import { APP_TEXT } from '@/lib/ui-text';
import { PAGES_TEXT } from '../utils/pages-text';

type SectionPickerDialogProps = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    types: readonly SectionTypeDefinition[];
    onPick: (type: SectionTypeDefinition) => void;
};

/** The section library by category, with a search; every option says what the section is for. */
export const SectionPickerDialog = ({ open, onOpenChange, types, onPick }: SectionPickerDialogProps) => {
    const [search, setSearch] = useState('');
    const groups = groupSectionTypes(types.filter((type) => matchesSectionSearch(type, search)));
    const text = PAGES_TEXT.picker;

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent closeLabel={APP_TEXT.common.close} className="max-h-[85vh] overflow-y-auto sm:max-w-3xl">
                <DialogHeader>
                    <DialogTitle>{text.title}</DialogTitle>
                    <DialogDescription>{text.description}</DialogDescription>
                </DialogHeader>
                <Input
                    type="search"
                    autoFocus
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder={text.search}
                    aria-label={text.search}
                    className="bg-card"
                />
                {groups.length === 0 && <p className="text-sm text-muted-foreground">{text.noResults}</p>}
                {groups.map((group) => (
                    <section key={group.category} aria-labelledby={`picker-${group.category}`} className="grid gap-2">
                        <h3
                            id={`picker-${group.category}`}
                            className="text-xs font-semibold uppercase tracking-wide text-muted-foreground"
                        >
                            {CONTENT_MODEL_TEXT.categories[group.category]}
                        </h3>
                        <ul className="grid gap-2 sm:grid-cols-2">
                            {group.types.map((type) => (
                                <li key={type.type}>
                                    <button
                                        type="button"
                                        onClick={() => onPick(type)}
                                        aria-label={text.add(type.label)}
                                        className="flex h-full w-full items-start gap-3 rounded-lg border border-border bg-card p-3 text-left transition-colors hover:border-primary/40 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                    >
                                        <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-accent/40 text-primary">
                                            <DynamicIcon
                                                name={type.icon as IconName}
                                                className="size-5"
                                                aria-hidden="true"
                                            />
                                        </span>
                                        <span className="grid gap-0.5">
                                            <span className="text-sm font-medium text-primary">{type.label}</span>
                                            <span className="text-xs text-muted-foreground">{type.description}</span>
                                        </span>
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </section>
                ))}
            </DialogContent>
        </Dialog>
    );
};
