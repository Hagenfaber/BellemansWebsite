import { Button } from '@brickhouse/ui/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@brickhouse/ui/ui/dialog';
import { cn } from '@brickhouse/ui/utils';
import { History } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { LoadingBlock } from '@/components/feedback';
import type { FieldDefinition } from '@/features/content-model/types';
import { ChangeList } from '@/features/editor/components';
import type { PageLabelLookup } from '@/features/editor/utils';
import { formatDateTime } from '@/lib/format';
import { APP_TEXT } from '@/lib/ui-text';
import { useGlobalsVersionQuery } from '../api/use-globals-version-query';
import { useGlobalsVersionsQuery } from '../api/use-globals-versions-query';
import { useRestoreGlobalsVersionMutation } from '../api/use-restore-globals-version-mutation';
import type { GlobalsEditorState } from '../hooks/use-globals-editor';
import { diffGlobals } from '../utils/globals-document';
import { GLOBALS_TEXT } from '../utils/globals-text';

type GlobalsVersionsDialogProps = {
    state: GlobalsEditorState;
    fields: readonly FieldDefinition[];
    languageCodes: readonly string[];
    pageLabel: PageLabelLookup;
};

/** The published versions of the globals: pick one to compare with the draft and restore it. */
export const GlobalsVersionsDialog = ({ state, fields, languageCodes, pageLabel }: GlobalsVersionsDialogProps) => {
    const [open, setOpen] = useState(false);
    const [selected, setSelected] = useState<number>();
    const versions = useGlobalsVersionsQuery();
    const version = useGlobalsVersionQuery(selected);
    const restore = useRestoreGlobalsVersionMutation(selected ?? 0);
    const text = GLOBALS_TEXT.versions;
    const changes = version.data
        ? diffGlobals(fields, state.editor.document, version.data, { pageLabel, languages: languageCodes })
        : [];

    const restoreSelected = async () => {
        await state.editor.autosave.flush();
        state.load(await restore.mutateAsync());
        toast.success(text.restored(selected ?? 0));
        setOpen(false);
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <Button variant="outline" onClick={() => setOpen(true)}>
                <History aria-hidden="true" />
                {text.open}
            </Button>
            <DialogContent closeLabel={APP_TEXT.common.close} className="max-h-[85vh] overflow-y-auto sm:max-w-3xl">
                <DialogHeader>
                    <DialogTitle>{text.title}</DialogTitle>
                    <DialogDescription>{text.intro}</DialogDescription>
                </DialogHeader>
                {versions.isPending && <LoadingBlock rows={2} />}
                {versions.data?.length === 0 && <p className="text-sm">{text.empty}</p>}
                <ul className="flex flex-wrap gap-2">
                    {versions.data?.map((entry) => (
                        <li key={entry.number}>
                            <button
                                type="button"
                                aria-pressed={selected === entry.number}
                                onClick={() => setSelected(entry.number)}
                                className={cn(
                                    'grid rounded-md border px-3 py-1.5 text-left text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                                    selected === entry.number
                                        ? 'border-primary bg-primary/5'
                                        : 'border-border hover:bg-muted',
                                )}
                            >
                                <span className="font-medium">{text.version(entry.number)}</span>
                                <span className="text-xs text-muted-foreground">
                                    {text.publishedBy(formatDateTime(entry.publishedAt), entry.publishedBy)}
                                </span>
                            </button>
                        </li>
                    ))}
                </ul>
                {selected !== undefined && (
                    <div className="grid gap-3">
                        {version.isPending ? <LoadingBlock rows={2} /> : <ChangeList changes={changes} />}
                        <Button
                            className="w-fit"
                            disabled={restore.isPending}
                            onClick={() => void restoreSelected().catch(() => undefined)}
                        >
                            {restore.isPending ? text.restoring : text.restore}
                        </Button>
                    </div>
                )}
            </DialogContent>
        </Dialog>
    );
};
