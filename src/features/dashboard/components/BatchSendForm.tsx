import {
  Alert,
  Button,
  FileButton,
  Group,
  List,
  Text,
  Textarea,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { IconUpload } from '@tabler/icons-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { getErrorDetails, getErrorMessage } from '@/shared/api/interceptor';
import { formatMoney } from '@/shared/utils/format';
import { dashboardApi } from '../api/dashboardApi';
import { MAX_BATCH_ROWS, parseBatchCsv } from '../utils/csv';
import { newIdempotencyKey } from '../utils/idempotency';

const SAMPLE = `+8801711000001,ACME,Sale ends tonight,camp-1
+8801711000002,ACME,Sale ends tonight,camp-1
+8801711000003,ACME,Sale ends tonight,camp-1
+8801811000004,ACME,Sale ends tonight,camp-1
+8801911000005,ACME,Sale ends tonight,camp-1
+971501234567,ACME,Sale ends tonight,camp-1
+971501234568,ACME,Sale ends tonight,camp-1
+8801711000006,ACME,Sale ends tonight,camp-1
+8801711000007,ACME,Sale ends tonight,camp-1
+971501234569,ACME,Sale ends tonight,camp-1`;

/**
 * Up to 1,000 messages from a CSV file or pasted rows: to, from, text, client_ref.
 * All or nothing: the API rejects the whole batch when one row is bad.
 */
export const BatchSendForm = () => {
  const queryClient = useQueryClient();
  const [idempotencyKey, setIdempotencyKey] = useState(newIdempotencyKey);
  const [csv, setCsv] = useState(SAMPLE);
  const { messages, errors } = parseBatchCsv(csv);

  const send = useMutation({
    mutationFn: dashboardApi.sendBatch,
    onSuccess: (result) => {
      setIdempotencyKey(newIdempotencyKey());
      notifications.show({ color: 'green', message: result.message });
      void queryClient.invalidateQueries({ queryKey: ['balance'] });
      void queryClient.invalidateQueries({ queryKey: ['messages'] });
    },
  });

  const handleCsvChange = (value: string) => {
    setCsv(value);
    // A changed batch is a new request
    setIdempotencyKey(newIdempotencyKey());
    send.reset();
  };

  const handleFile = async (file: File | null) => {
    if (file) handleCsvChange(await file.text());
  };

  const errorDetails = getErrorDetails(send.error);

  return (
    <div>
      <Group justify="space-between" mb={4}>
        <Text size="sm" fw={500}>
          Rows (to, from, text, client_ref), up to {MAX_BATCH_ROWS}
        </Text>
        <FileButton
          disabled={send.isPending}
          onChange={(file) => void handleFile(file)}
          accept=".csv,text/csv"
        >
          {(props) => (
            <Button
              {...props}
              size="compact-sm"
              variant="default"
              disabled={send.isPending}
              leftSection={<IconUpload size={14} />}
            >
              Load CSV file
            </Button>
          )}
        </FileButton>
      </Group>
      <Textarea
        value={csv}
        onChange={(event) => handleCsvChange(event.currentTarget.value)}
        disabled={send.isPending}
        autosize
        minRows={4}
        maxRows={10}
        styles={{
          input: {
            fontFamily: 'var(--mantine-font-family-monospace)',
            fontSize: 12,
          },
        }}
      />

      <Group gap="lg" my="sm">
        <Text size="xs" c="dimmed">
          Rows <b>{messages.length}</b>
        </Text>
        {send.data && (
          <>
            <Text size="xs" c="dimmed">
              Accepted <b>{send.data.data.count}</b>
            </Text>
            <Text size="xs" c="dimmed">
              Total price <b>{formatMoney(send.data.data.totalPrice)}</b>
            </Text>
          </>
        )}
      </Group>

      {errors.length > 0 && (
        <Alert color="orange" mb="sm" title="Fix these rows first">
          <List size="sm">
            {errors.slice(0, 5).map((error) => (
              <List.Item key={error}>{error}</List.Item>
            ))}
          </List>
        </Alert>
      )}

      {send.error && (
        <Alert color="red" mb="sm" title={getErrorMessage(send.error)}>
          {errorDetails.length > 0 && (
            <List size="sm">
              {errorDetails.slice(0, 5).map((detail) => (
                <List.Item key={detail}>{detail}</List.Item>
              ))}
            </List>
          )}
        </Alert>
      )}

      <Group gap="sm">
        <Button
          onClick={() => send.mutate({ messages, idempotencyKey })}
          loading={send.isPending}
          disabled={messages.length === 0 || errors.length > 0}
        >
          Send batch
        </Button>
        <Text size="xs" c="dimmed">
          All or nothing: one bad row rejects the whole batch.
        </Text>
      </Group>
    </div>
  );
};
