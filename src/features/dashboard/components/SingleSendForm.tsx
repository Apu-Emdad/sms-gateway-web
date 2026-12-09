import { Alert, Button, Group, List, SimpleGrid, Text } from '@mantine/core';
import { useDebouncedValue } from '@mantine/hooks';
import { notifications } from '@mantine/notifications';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { FormProvider, useForm, useWatch } from 'react-hook-form';
import { getErrorDetails, getErrorMessage } from '@/shared/api/interceptor';
import { FormTextarea, FormTextInput } from '@/shared/components/ui/FormFields';
import { formatMoney } from '@/shared/utils/format';
import { dashboardApi } from '../api/dashboardApi';
import {
  sendMessageSchema,
  type SendMessageValues,
} from '../schemas/sendMessage.schema';
import { newIdempotencyKey } from '../utils/idempotency';

const DEFAULT_VALUES: SendMessageValues = {
  to: '+8801711000001',
  from: 'ACME',
  text: 'Your OTP is 123456',
  client_ref: '',
};

const E164 = /^\+[1-9]\d{7,14}$/;

/**
 * One test SMS. The price preview comes from POST /v1/messages/quote while typing.
 * The same Idempotency-Key is kept until a send succeeds, so a double click or a
 * retry after an error never sends twice.
 */
export const SingleSendForm = () => {
  const queryClient = useQueryClient();
  const [idempotencyKey, setIdempotencyKey] = useState(newIdempotencyKey);
  const form = useForm<SendMessageValues>({
    resolver: zodResolver(sendMessageSchema),
    defaultValues: DEFAULT_VALUES,
  });

  const [to, text] = useWatch({ control: form.control, name: ['to', 'text'] });
  const [quoteInput] = useDebouncedValue({ to, text }, 300);
  const canQuote = E164.test(quoteInput.to) && quoteInput.text.length > 0;

  const quote = useQuery({
    queryKey: ['quote', quoteInput],
    queryFn: () => dashboardApi.getQuote(quoteInput),
    enabled: canQuote,
  });

  const send = useMutation({
    mutationFn: dashboardApi.sendMessage,
    onSuccess: (result) => {
      setIdempotencyKey(newIdempotencyKey());
      notifications.show({
        color: 'green',
        message: `${result.message}: ${result.data.uid}`,
      });
      void queryClient.invalidateQueries({ queryKey: ['balance'] });
      void queryClient.invalidateQueries({ queryKey: ['messages'] });
    },
  });

  const handleSubmit = (values: SendMessageValues) => {
    const { client_ref, ...rest } = values;
    send.mutate({
      body: client_ref ? { ...rest, client_ref } : rest,
      idempotencyKey,
    });
  };

  const errorDetails = getErrorDetails(send.error);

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
          encoding={quote.data?.encoding}
          units={quote.data?.units}
          segments={quote.data?.segments}
          price={quote.data?.price}
        />

        {send.error && (
          <Alert color="red" mb="sm" title={getErrorMessage(send.error)}>
            {errorDetails.length > 0 && (
              <List size="sm">
                {errorDetails.map((detail) => (
                  <List.Item key={detail}>{detail}</List.Item>
                ))}
              </List>
            )}
          </Alert>
        )}

        <Group gap="sm">
          <Button type="submit" loading={send.isPending}>
            Send
          </Button>
          <Text size="xs" c="dimmed">
            An Idempotency-Key is added for you, so a double click sends once.
          </Text>
        </Group>
      </form>
    </FormProvider>
  );
};

interface QuotePreviewProps {
  canQuote: boolean;
  isFetching: boolean;
  error: unknown;
  encoding?: string;
  units?: number;
  segments?: number;
  price?: number;
}

const QuotePreview = ({
  canQuote,
  isFetching,
  error,
  encoding,
  units,
  segments,
  price,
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
        {getErrorDetails(error)[0] ?? getErrorMessage(error)}
      </Text>
    );
  }
  if (price === undefined) {
    return (
      <Text size="xs" c="dimmed" my="sm">
        Calculating price…
      </Text>
    );
  }
  return (
    <Group gap="lg" my="sm" opacity={isFetching ? 0.6 : 1}>
      <Text size="xs" c="dimmed">
        Encoding <b>{encoding}</b>
      </Text>
      <Text size="xs" c="dimmed">
        Units <b>{units}</b>
      </Text>
      <Text size="xs" c="dimmed">
        Segments <b>{segments}</b>
      </Text>
      <Text size="xs" c="dimmed">
        Price <b>{formatMoney(price)}</b>
      </Text>
    </Group>
  );
};
