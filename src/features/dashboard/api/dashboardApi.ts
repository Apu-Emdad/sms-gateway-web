import { queryOptions, type QueryClient } from '@tanstack/react-query';
import dayjs from 'dayjs';
import { axios } from '@/shared/api/interceptor';
import type { Result } from '@/shared/api/types';
import type {
  AcceptedBatch,
  AcceptedMessage,
  Balance,
  MessageDetail,
  MessagesFiltersState,
  MessagesList,
  Quote,
  SendMessageBody,
} from '../types';

const IDEMPOTENCY_HEADER = 'Idempotency-Key';

/**
 * The API filters on created time with from <= createdAt < to, so "to" is the
 * start of the day after the picked day. An empty value means no filter.
 */
const toDateRange = (from: string, to: string) => ({
  from: from ? dayjs(from).startOf('day').toISOString() : '',
  to: to ? dayjs(to).add(1, 'day').startOf('day').toISOString() : '',
});

export const dashboardApi = {
  getBalance: async () =>
    (await axios.get<Result<Balance>>('/v1/balance')).data.data,

  getMessages: async ({ from, to, ...rest }: MessagesFiltersState) =>
    (
      await axios.get<Result<MessagesList>>('/v1/messages', {
        params: { ...rest, ...toDateRange(from, to) },
      })
    ).data.data,

  getMessage: async (uid: string) =>
    (await axios.get<Result<MessageDetail>>(`/v1/messages/${uid}`)).data.data,

  getQuote: async (body: { to: string; text: string }) =>
    (await axios.post<Result<Quote>>('/v1/messages/quote', body)).data.data,

  sendMessage: async ({
    body,
    idempotencyKey,
  }: {
    body: SendMessageBody;
    idempotencyKey: string;
  }) =>
    (
      await axios.post<Result<AcceptedMessage>>('/v1/messages', body, {
        headers: { [IDEMPOTENCY_HEADER]: idempotencyKey },
      })
    ).data,

  sendBatch: async ({
    messages,
    idempotencyKey,
  }: {
    messages: SendMessageBody[];
    idempotencyKey: string;
  }) =>
    (
      await axios.post<Result<AcceptedBatch>>(
        '/v1/messages/batch',
        { messages },
        { headers: { [IDEMPOTENCY_HEADER]: idempotencyKey } },
      )
    ).data,

  /** null turns webhooks off */
  setCallbackUrl: async (url: string | null) =>
    (
      await axios.put<Result<{ callbackUrl: string | null }>>(
        '/v1/callback-url',
        { url },
      )
    ).data,
};

/** Shared by the counts and the webhook card, so both read one cached request. */
export const balanceQuery = queryOptions({
  queryKey: ['balance'],
  queryFn: dashboardApi.getBalance,
});

/** After a send or a status change: the counts and the message list are out of date. */
export const refreshBalanceAndMessages = (queryClient: QueryClient) => {
  void queryClient.invalidateQueries({ queryKey: balanceQuery.queryKey });
  void queryClient.invalidateQueries({ queryKey: ['messages'] });
};
