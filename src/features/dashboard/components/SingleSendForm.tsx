import { Button, Group, SimpleGrid, Text } from '@mantine/core';
import { useDebouncedValue } from '@mantine/hooks';
import { notifications } from '@mantine/notifications';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { FormProvider, useForm, useWatch } from 'react-hook-form';
import { getFirstError } from '@/shared/api/interceptor';
import { FormTextarea, FormTextInput } from '@/shared/components/ui/FormFields';
import { formatMoney } from '@/shared/utils/format';
import { dashboardApi, refreshBalanceAndMessages } from '../api/dashboardApi';
import {
  sendMessageSchema,
  type SendMessageValues,
} from '../schemas/sendMessage.schema';
import type { Quote } from '../types';
import { newIdempotencyKey } from '../utils/idempotency';
import { ApiErrorAlert } from './ApiErrorAlert';

const DEFAULT_VALUES: SendMessageValues = {
  to: '+8801711000001',
  from: 'ACME',
  text: 'Your OTP is 123456',
  client_ref: '',
};

/**
 * One test SMS. The price preview comes from POST /v1/messages/quote while typing.
 * The same Idempotency-Key is kept until a send succeeds, so a double click or a
 * retry after an error never sends twice.
 */
export const SingleSendForm = () => {
  const queryClient = useQueryClient();
  const [idempotencyKey, setIdempotencyKey] = useState(newIdempotencyKey);
  const send = useMutation({
    mutationFn: dashboardApi.sendMessage,
    onSuccess: (result) => {
      setIdempotencyKey(newIdempotencyKey());
      notifications.show({
        color: 'green',
        message: `${result.message}: ${result.data.uid}`,
      });
      refreshBalanceAndMessages(queryClient);
    },
  });

  const form = useForm<SendMessageValues>({
    resolver: zodResolver(sendMessageSchema),
    defaultValues: DEFAULT_VALUES,
    // Every input is disabled while the message is being sent
    disabled: send.isPending,
  });

  const [to, text] = useWatch({ control: form.control, name: ['to', 'text'] });
  // Strings, not an object: a new object each render would restart the debounce forever
  const [quoteTo] = useDebouncedValue(to, 300);
  const [quoteText] = useDebouncedValue(text, 300);
  const quoteInput = { to: quoteTo, text: quoteText };
  // Same number rule as the form
  const canQuote =
    sendMessageSchema.shape.to.safeParse(quoteTo).success &&
    quoteText.length > 0;

  const quote = useQuery({
    queryKey: ['quote', quoteInput],
    queryFn: () => dashboardApi.getQuote(quoteInput),
    enabled: canQuote,
  });

  const handleSubmit = (values: SendMessageValues) => {
    const { client_ref, ...rest } = values;
    send.mutate({
      body: client_ref ? { ...rest, client_ref } : rest,
      idempotencyKey,
    });
  };

  return (
    <FormProvider {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} noValidate>
        <SimpleGrid cols={{ base: 1, sm: 3 }} mb="sm">
          <FormTextInput name="to" label="To (E.164)" />
          <FormTextInput name="from" label="From (sender ID)" maxLength={11} />
          <FormTextInput
            name="client_ref"
            label="Client ref (optional)"
            placeholder="order-1001"
          />
        </SimpleGrid>
        <FormTextarea name="text" label="Text" autosize minRows={3} />

        <QuotePreview
          canQuote={canQuote}
          isFetching={quote.isFetching}
          error={quote.error}
          quote={quote.data}
        />

        <ApiErrorAlert error={send.error} />

        <Group gap="sm">
          <Button type="submit" loading={send.isPending}>
            Send
          </Button>
        </Group>
      </form>
    </FormProvider>
  );
};

interface QuotePreviewProps {
  canQuote: boolean;
  isFetching: boolean;
  error: unknown;
  quote?: Quote;
}

const QuotePreview = ({
  canQuote,
  isFetching,
  error,
  quote,
}: QuotePreviewProps) => {
  if (!canQuote) {
    return (
      <Text size="xs" c="dimmed" my="sm">
        Enter a valid number and some text to see the price.
      </Text>
    );
  }
  if (error) {
    return (
      <Text size="xs" c="red" my="sm">
        {getFirstError(error)}
      </Text>
    );
  }
  if (!quote) {
    return (
      <Text size="xs" c="dimmed" my="sm">
        Calculating price…
      </Text>
    );
  }
  return (
    <Group gap="lg" my="sm" opacity={isFetching ? 0.6 : 1}>
      <Text size="xs" c="dimmed">
        Encoding <b>{quote.encoding}</b>
      </Text>
      <Text size="xs" c="dimmed">
        Units <b>{quote.units}</b>
      </Text>
      <Text size="xs" c="dimmed">
        Segments <b>{quote.segments}</b>
      </Text>
      <Text size="xs" c="dimmed">
        Price <b>{formatMoney(quote.price)}</b>
      </Text>
    </Group>
  );
};
