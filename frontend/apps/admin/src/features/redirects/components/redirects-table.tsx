import { Table, TableBody, TableCaption, TableHead, TableHeader, TableRow } from '@brickhouse/ui/ui/table';
import type { Redirect } from '../types';
import { REDIRECTS_TEXT } from '../utils/redirects-text';
import { RedirectRow } from './redirect-row';

type RedirectsTableProps = {
    redirects: Redirect[];
    now: number;
};

export const RedirectsTable = ({ redirects, now }: RedirectsTableProps) => {
    const text = REDIRECTS_TEXT.table;

    return (
        <Table>
            <TableCaption className="sr-only">{text.caption}</TableCaption>
            <TableHeader>
                <TableRow>
                    <TableHead scope="col">{text.redirect}</TableHead>
                    <TableHead scope="col">{text.type}</TableHead>
                    <TableHead scope="col">{text.hits}</TableHead>
                    <TableHead scope="col">{text.lastHit}</TableHead>
                    <TableHead scope="col">{text.created}</TableHead>
                    <TableHead scope="col" className="text-right">
                        {text.actions}
                    </TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {redirects.map((redirect) => (
                    <RedirectRow key={redirect.id} redirect={redirect} now={now} />
                ))}
            </TableBody>
        </Table>
    );
};
