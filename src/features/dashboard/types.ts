/** field names are camelCase, as the NestJS API returns them. */

export type MessageStatus =
  | 'ACCEPTED'
  | 'QUEUED'
  | 'SUBMITTED'
  | 'DELIVERED'
  | 'UNDELIVERED'
  | 'EXPIRED'
  | 'FAILED';

export type Encoding = 'GSM7' | 'UCS2';

export interface Message {
  uid: string;
  to: string;
  from: string;
  text: string;
  clientRef: string | null;
  encoding: Encoding;
  segments: number;
  price: number;
  status: MessageStatus;
  attempts: number;
  lastError: string | null;
  createdAt: string;
  submittedAt: string | null;
  completedAt: string | null;
}

export interface MessageEvent {
  status: MessageStatus;
  note: string | null;
  at: string;
}

export interface MessageDetail extends Message {
  events: MessageEvent[];
}

export interface MessagesList {
  items: Message[];
  page: number;
  limit: number;
  total: number;
}

export interface Balance {
  uid: string;
  name: string;
  balance: number;
  openingBalance: number;
  /** null when webhooks are off */
  callbackUrl: string | null;
  counts: Record<MessageStatus, number>;
}

export interface Quote {
  encoding: Encoding;
  segments: number;
  pricePerSegment: number;
  price: number;
  units: number;
}

export interface AcceptedMessage {
  uid: string;
  status: MessageStatus;
  encoding: Encoding;
  segments: number;
  price: number;
  clientRef: string | null;
}

export interface AcceptedBatch {
  count: number;
  totalPrice: number;
  messages: AcceptedMessage[];
}

export interface SendMessageBody {
  to: string;
  from: string;
  text: string;
  client_ref?: string;
}

/** one live status change from GET /v1/stream */
export interface StatusChange {
  uid: string;
  to: string;
  text: string;
  status: MessageStatus;
  at: string;
}

export interface MessagesFiltersState {
  status: MessageStatus | '';
  client_ref: string;
  /** picked days, YYYY-MM-DD */
  from: string;
  to: string;
  page: number;
  limit: number;
}
