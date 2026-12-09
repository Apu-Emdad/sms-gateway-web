import { Button, Card, Group, Text, TextInput, Title } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { getErrorDetails, getErrorMessage } from '@/shared/api/interceptor';
import { dashboardApi } from '../api/dashboardApi';

/**
 * Sets or clears the tenant's callback URL. The API has no route that reads the
 * saved URL back, so the field starts empty.
 */
export const WebhookCard = () => {
  const [url, setUrl] = useState('');

  const save = useMutation({
    mutationFn: dashboardApi.setCallbackUrl,
    onSuccess: (result) =>
      notifications.show({ color: 'green', message: result.message }),
  });

  const error = save.error
    ? (getErrorDetails(save.error)[0] ?? getErrorMessage(save.error))
    : null;

  return (
    <Card withBorder padding="lg">
      <Title order={3} fz={16} mb="sm">
        Webhook
      </Title>
      <TextInput
        label="Callback URL"
        placeholder="http://localhost:5002/tenant-webhook"
        value={url}
        onChange={(event) => {
          setUrl(event.currentTarget.value);
          save.reset();
        }}
        error={error}
      />
      <Group gap="sm" mt="sm">
        <Button
          size="sm"
          onClick={() => save.mutate(url.trim())}
          loading={save.isPending && save.variables !== null}
          disabled={!url.trim()}
        >
          Save
        </Button>
        <Button
          size="sm"
          variant="default"
          onClick={() => {
            setUrl('');
            save.mutate(null);
          }}
          loading={save.isPending && save.variables === null}
        >
          Turn off
        </Button>
      </Group>
      <Text size="xs" c="dimmed" mt="xs">
        Final statuses are POSTed to this URL.
      </Text>
    </Card>
  );
};
