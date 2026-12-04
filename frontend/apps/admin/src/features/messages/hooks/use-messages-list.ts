import { useEffect, useState } from 'react';
import { useContactRequestsQuery } from '../api/use-contact-requests-query';
import type { ContactRequestStatus } from '../types';
import { PAGE_SIZE } from '../utils/message-rules';
import { lastPageSkip } from '../utils/pagination';

/**
 * The message list's filter and page, kept in component state, and the page they select. A new filter
 * starts on the first page; a page emptied by a delete moves back to the last page that still exists.
 */
export const useMessagesList = () => {
    const [status, setStatusState] = useState<ContactRequestStatus>();
    const [skip, setSkip] = useState(0);
    const query = useContactRequestsQuery({ status, skip, take: PAGE_SIZE });
    const total = query.data?.total;

    useEffect(() => {
        if (total !== undefined && skip > 0 && skip >= total) {
            setSkip(lastPageSkip(total, PAGE_SIZE));
        }
    }, [total, skip]);

    const setStatus = (next: ContactRequestStatus | undefined) => {
        setStatusState(next);
        setSkip(0);
    };

    return { status, setStatus, skip, setSkip, take: PAGE_SIZE, query };
};

export type MessagesListState = ReturnType<typeof useMessagesList>;
