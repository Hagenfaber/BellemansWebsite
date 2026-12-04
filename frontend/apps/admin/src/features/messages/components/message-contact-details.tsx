import { formatDateTime } from '@/lib/format';
import type { ContactRequestDetail } from '../types';
import { toMailtoHref, toTelephoneHref } from '../utils/contact-links';
import { MESSAGES_TEXT } from '../utils/messages-text';
import { DetailSection } from './detail-section';

type MessageContactDetailsProps = {
    request: ContactRequestDetail;
};

const LINK_CLASS =
    'rounded-sm text-primary underline underline-offset-4 hover:no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';

/** Who sent the message and from where, with the e-mail address and phone number as links. */
export const MessageContactDetails = ({ request }: MessageContactDetailsProps) => {
    const text = MESSAGES_TEXT.detail;

    return (
        <DetailSection title={text.contact}>
            <dl className="grid grid-cols-[max-content_minmax(0,1fr)] gap-x-4 gap-y-1.5 text-sm">
                <dt className="text-muted-foreground">{text.name}</dt>
                <dd>{request.name}</dd>
                <dt className="text-muted-foreground">{text.email}</dt>
                <dd className="break-all">
                    <a href={toMailtoHref(request.email)} className={LINK_CLASS}>
                        {request.email}
                    </a>
                </dd>
                <dt className="text-muted-foreground">{text.phone}</dt>
                <dd>
                    {request.phone ? (
                        <a href={toTelephoneHref(request.phone)} className={LINK_CLASS}>
                            {request.phone}
                        </a>
                    ) : (
                        text.none
                    )}
                </dd>
                <dt className="text-muted-foreground">{text.language}</dt>
                <dd>
                    <code className="text-xs">{request.language}</code>
                </dd>
                <dt className="text-muted-foreground">{text.pagePath}</dt>
                <dd className="break-all">
                    <code className="text-xs">{request.pagePath}</code>
                </dd>
                <dt className="text-muted-foreground">{text.received}</dt>
                <dd>
                    <time dateTime={request.createdAt}>{formatDateTime(request.createdAt)}</time>
                </dd>
            </dl>
        </DetailSection>
    );
};
