export { toMailtoHref, toTelephoneHref } from './contact-links';
export {
    type AttemptDescription,
    attemptsNewestFirst,
    attemptsOfKind,
    deliveryKindLabel,
    describeAttempt,
    errorKindLabel,
    latestAttempt,
    statusCodeText,
} from './delivery-attempts';
export {
    autoReplyExplanation,
    deliveryExplanation,
    deliveryTimingText,
    nextAttemptText,
    statusExplanation,
} from './delivery-timing';
export {
    DEFAULT_RETENTION_DAYS,
    DETAIL_PENDING_REFETCH_INTERVAL_MS,
    LIST_PENDING_REFETCH_INTERVAL_MS,
    PAGE_SIZE,
    RESPONSE_PREVIEW_LENGTH,
    SUMMARY_REFETCH_INTERVAL_MS,
} from './message-rules';
export {
    canRetry,
    deliveryStatuses,
    emptyListText,
    MESSAGE_FILTERS,
    type MessageFilter,
    pendingRefetchInterval,
    type StatusBadgeVariant,
    statusBadgeVariant,
    statusLabel,
} from './message-status';
export { MESSAGES_TEXT } from './messages-text';
export { lastPageSkip, type PageState, type PageWindow, pageRangeText, pageState } from './pagination';
export { resolveRetentionDays, retentionNote } from './retention';
export { previewText, type TextPreview } from './text-preview';
