import {
  Group,
  Modal,
  SimpleGrid,
  Skeleton,
  Stack,
  Text,
  Timeline,
} from '@mantine/core';
import { useQuery } from '@tanstack/react-query';
import { getErrorMessage } from '@/shared/api/interceptor';
import { ErrorState } from '@/shared/components/ui/ErrorState';
import { formatMoney, formatTime } from '@/shared/utils/format';
import { dashboardApi } from '../api/dashboardApi';
import { StatusBadge } from './StatusBadge';

interface Props {
  uid: string | null;
  onClose: () => void;
}

/** One message with its full event history, oldest event first. Open while a uid is set. */
export const MessageDetailModal = ({ uid, onClose }: Props) => {
  const { data, isPending, error, refetch } = useQuery({
    queryKey: ['message', uid],
    queryFn: () => dashboardApi.getMessage(uid ?? ''),
    enabled: !!uid,
  });

  return (
    <Modal
      opened={!!uid}
      onClose={onClose}
      size="lg"
      title={
        <Text fw={600}>
          Message{' '}
          <Text span ff="monospace" fz={13} c="dimmed">
            {uid}
          </Text>
        </Text>
      }
    >
      {error ? (
        <ErrorState message={getErrorMessage(error)} onRetry={refetch} />
      ) : isPending ? (
        <Stack gap="xs">
          {[70, 55, 65, 40, 60].map((width) => (
            <Skeleton key={width} h={12} w={`${width}%`} />
          ))}
        </Stack>
      ) : (
        <>
          <SimpleGrid cols={2} spacing={6} verticalSpacing={6} mb="md">
            <Field label="To" value={data.to} />
            <Field label="From" value={data.from} />
            <Field
              label="Encoding"
              value={`${data.encoding} · ${data.segments} segment${data.segments === 1 ? '' : 's'}`}
            />
            <Field label="Price" value={formatMoney(data.price)} />
            <Field label="Attempts" value={String(data.attempts)} />
            <Field label="Client ref" value={data.clientRef ?? '—'} />
            <Text size="sm" c="dimmed">
              Status
            </Text>
            <Group>
              <StatusBadge status={data.status} />
            </Group>
          </SimpleGrid>
          <Text size="sm" mb="md" style={{ wordBreak: 'break-word' }}>
            {data.text}
          </Text>
          <Timeline
            active={data.events.length - 1}
            bulletSize={12}
            lineWidth={2}
          >
            {data.events.map((event, index) => (
              <Timeline.Item
                key={index}
                title={
                  <Text size="sm" fw={500}>
                    {event.status}{' '}
                    <Text span size="xs" c="dimmed" fw={400}>
                      · {formatTime(event.at)}
                    </Text>
                  </Text>
                }
              >
                {event.note && (
                  <Text size="xs" c="dimmed">
                    {event.note}
                  </Text>
                )}
              </Timeline.Item>
            ))}
          </Timeline>
        </>
      )}
    </Modal>
  );
};

const Field = ({ label, value }: { label: string; value: string }) => {
  return (
    <>
      <Text size="sm" c="dimmed">
        {label}
      </Text>
      <Text size="sm">{value}</Text>
    </>
  );
};
