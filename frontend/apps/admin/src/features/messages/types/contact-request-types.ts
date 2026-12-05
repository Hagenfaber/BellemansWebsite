import type { components } from '@generated/schema';

/** One row of the message list (the API calls it `ContactRequestSummary`). */
export type ContactRequestListItem = components['schemas']['ContactRequestSummary'];
/** A message with its contact details and every delivery attempt. */
export type ContactRequestDetail = components['schemas']['ContactRequestDetail'];
export type ContactRequestPage = components['schemas']['ContactRequestPage'];
export type ContactDeliveryAttempt = components['schemas']['ContactDeliveryAttempt'];
/** The counts behind the dashboard alert, and the retention period when the API reports it. */
export type ContactRequestsSummary = components['schemas']['ContactRequestsSummary'];

export type ContactRequestStatus = ContactRequestListItem['status'];
export type DeliveryErrorKind = ContactDeliveryAttempt['errorKind'];
/** One e-mail a message causes: `notification` to the practice, `autoReply` to the visitor. */
export type DeliveryKind = ContactDeliveryAttempt['kind'];
/** The automatic reply's own delivery state; null when the visitor gets none. */
export type AutoReplyDelivery = NonNullable<ContactRequestDetail['autoReply']>;
