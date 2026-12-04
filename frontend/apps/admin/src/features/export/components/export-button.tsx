import { Button } from '@brickhouse/ui/ui/button';
import { Download } from 'lucide-react';
import { type ComponentProps, useId } from 'react';
import { useAuth } from '@/lib/auth/use-auth';
import { useExportDownload } from '../hooks/use-export-download';
import { EXPORT_TEXT } from '../utils/export-text';

type ExportButtonProps = Pick<ComponentProps<typeof Button>, 'variant' | 'size' | 'className'>;

/**
 * Downloads everything the site holds as one JSON file. Renders nothing for anyone who may not export
 * (content admins only; the API refuses the others a 403 anyway).
 */
export const ExportButton = ({ variant = 'outline', size, className }: ExportButtonProps) => {
    const { can } = useAuth();
    const { download, isPending } = useExportDownload();
    const hintId = useId();

    if (!can('exportContent')) {
        return null;
    }

    return (
        <>
            <Button
                type="button"
                variant={variant}
                size={size}
                className={className}
                disabled={isPending}
                aria-describedby={hintId}
                title={EXPORT_TEXT.hint}
                onClick={download}
            >
                <Download aria-hidden="true" />
                {isPending ? EXPORT_TEXT.pending : EXPORT_TEXT.button}
            </Button>
            <span id={hintId} className="sr-only">
                {EXPORT_TEXT.hint}
            </span>
        </>
    );
};
