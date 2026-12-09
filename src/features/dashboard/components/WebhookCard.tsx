import {
  Badge,
  Button,
  Card,
  Group,
  Skeleton,
  Text,
  TextInput,
  Title,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useAppSelector } from '@/app/store/hooks';
import { getErrorDetails, getErrorMessage } from '@/shared/api/interceptor';
import { ErrorState } from '@/shared/components/ui/ErrorState';
import { dashboardApi } from '../api/dashboardApi';
import type { Balance } from '../types';

// The mock carrier's webhook receiver, which logs each call
const DEFAULT_CALLBACK_URL = 'http://localhost:5002/tenant-webhook';

/**
 * The tenant's callback URL, read from GET /v1/balance. Shows whether webhooks are
 * on, and lets the tenant save a URL or turn webhooks off.
 */
export const WebhookCard = () => {
  const apiKey = useAppSelector((state) => state.tenant.apiKey);
  const { data, isPending, error, refetch } = useQuery({
    queryKey: ['balance'],
    queryFn: dashboardApi.getBalance,
  });

  return (
    <Card withBorder padding="lg">
      <Group justify="space-between" mb="sm">
        <Title order={3} fz={16}>
          Webhook
        </Title>
        {data && (
          <Badge variant="light" color={data.callbackUrl ? 'green' : 'gray'}>
            {data.callbackUrl ? 'On' : 'Off'}
          </Badge>
        )}
      </Group>
      {error ? (
        <ErrorState message={getErrorMessage(error)} onRetry={refetch} />
      ) : isPending ? (
        <Skeleton h={90} />
      ) : (
        // A new tenant starts the form again with its own saved URL
        <WebhookForm key={apiKey} savedUrl={data.callbackUrl} />
      )}
    </Card>
  );
};

/**
 * The URL field starts with the saved URL, or the mock carrier's receiver when
 * webhooks are off. Turning webhooks off keeps the text, so it can be saved again.
 */
const WebhookForm = ({ savedUrl }: { savedUrl: string | null }) => {
  const queryClient = useQueryClient();
  const [url, setUrl] = useState(savedUrl ?? DEFAULT_CALLBACK_URL);

  const save = useMutation({
    mutationFn: dashboardApi.setCallbackUrl,
    onSuccess: (result) => {
      notifications.show({ color: 'green', message: result.message });
      // The response has the new URL, so the cached balance is updated without a refetch
      queryClient.setQueryData<Balance>(
        ['balance'],
        (balance) =>
          balance && { ...balance, callbackUrl: result.data.callbackUrl },
      );
    },
  });

  const error = save.error
    ? (getErrorDetails(save.error)[0] ?? getErrorMessage(save.error))
    : null;

  return (
    <>
      <TextInput
        label="Callback URL"
        value={url}
        onChange={(event) => {
          setUrl(event.currentTarget.value);
          save.reset();
        }}
        error={error}
        disabled={save.isPending}
      />
      <Group gap="sm" mt="sm">
        <Button
          size="sm"
          onClick={() => save.mutate(url.trim())}
          loading={save.isPending && save.variables !== null}
          // Also disabled while Turn off is saving, or when the URL is already saved
          disabled={!url.trim() || url.trim() === savedUrl || save.isPending}
        >
          Save
        </Button>
        <Button
          size="sm"
          variant="default"
          onClick={() => save.mutate(null)}
          loading={save.isPending && save.variables === null}
          disabled={!savedUrl || save.isPending}
        >
          Turn off
        </Button>
      </Group>
      <Text size="xs" c="dimmed" mt="xs">
        Final statuses are POSTed to this URL.
      </Text>
    </>
  );
};
