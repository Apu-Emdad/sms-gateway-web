import type { MessageStatus } from '../types';

/** In lifecycle order */
export const MESSAGE_STATUSES: MessageStatus[] = [
  'ACCEPTED',
  'QUEUED',
  'SUBMITTED',
  'DELIVERED',
  'UNDELIVERED',
  'EXPIRED',
  'FAILED',
];

export const STATUS_COLOR: Record<MessageStatus, string> = {
  ACCEPTED: 'blue',
  QUEUED: 'orange',
  SUBMITTED: 'indigo',
  DELIVERED: 'green',
  UNDELIVERED: 'red',
  EXPIRED: 'red',
  FAILED: 'red',
};

export const STATUS_LABEL: Record<MessageStatus, string> = {
  ACCEPTED: 'Accepted',
  QUEUED: 'Queued',
  SUBMITTED: 'Submitted',
  DELIVERED: 'Delivered',
  UNDELIVERED: 'Undelivered',
  EXPIRED: 'Expired',
  FAILED: 'Failed (refunded)',
};
