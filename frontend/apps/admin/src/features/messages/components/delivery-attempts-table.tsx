import { Table, TableBody, TableCaption, TableHead, TableHeader, TableRow } from '@brickhouse/ui/ui/table';
import type { ContactDeliveryAttempt } from '../types';
import { attemptsNewestFirst } from '../utils/delivery-attempts';
import { MESSAGES_TEXT } from '../utils/messages-text';
import { DeliveryAttemptRow } from './delivery-attempt-row';
import { DetailSection } from './detail-section';

type DeliveryAttemptsTableProps = {
    attempts: readonly ContactDeliveryAttempt[];
};

/**
 * Every attempt to mail the message or its automatic reply, newest first, each marked with its kind and
 * with exactly what the e-mail provider answered.
 */
export const DeliveryAttemptsTable = ({ attempts }: DeliveryAttemptsTableProps) => {
    const text = MESSAGES_TEXT.attempts;
    const sorted = attemptsNewestFirst(attempts);

    return (
        <DetailSection title={text.heading}>
            {sorted.length === 0 && <p className="text-sm text-muted-foreground">{text.empty}</p>}
            {sorted.length > 0 && (
                <Table>
                    <TableCaption className="sr-only">{text.caption}</TableCaption>
                    <TableHeader>
                        <TableRow>
                            <TableHead scope="col">{text.at}</TableHead>
                            <TableHead scope="col">{text.kind}</TableHead>
                            <TableHead scope="col">{text.statusCode}</TableHead>
                            <TableHead scope="col">{text.result}</TableHead>
                            <TableHead scope="col">{text.errorKind}</TableHead>
                            <TableHead scope="col">{text.response}</TableHead>
                            <TableHead scope="col" className="text-right">
                                {text.duration}
                            </TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {sorted.map((attempt) => (
                            <DeliveryAttemptRow key={`${attempt.kind}-${attempt.at}`} attempt={attempt} />
                        ))}
                    </TableBody>
                </Table>
            )}
        </DetailSection>
    );
};
