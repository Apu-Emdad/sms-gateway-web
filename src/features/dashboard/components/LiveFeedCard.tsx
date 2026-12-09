import { Alert, Anchor, Card, Text, Title } from '@mantine/core';
import { useAppSelector } from '@/app/store/hooks';
import {
  CustomTable,
  type TableHeader,
} from '@/shared/components/ui/CustomTable';
import { formatTime } from '@/shared/utils/format';
import type { StatusChange } from '../types';
import { StatusBadge } from './StatusBadge';

// As long as "Your OTP is 001000"
const MAX_TEXT_CHARS = 18;

/** The latest status of each message, as it changes, from the live stream. */
export const LiveFeedCard = ({
  onSelect,
}: {
  onSelect: (uid: string) => void;
}) => {
  const { connection, events } = useAppSelector((state) => state.stream);

  return (
    <Card withBorder padding="lg">
      <Title order={3} fz={16} mb="sm">
        Live updates
      </Title>
      {connection === 'offline' && (
        <Alert color="red" mb="sm" title="Live updates disconnected">
          Reconnecting in 5 s…
        </Alert>
      )}
      <CustomTable
        headers={getTableHeaders({ onSelect })}
        rows={events}
        isPending={connection === 'connecting' && events.length === 0}
        error={null}
        onRetry={() => {}}
        emptyTitle="Listening"
        emptyDescription="Status changes appear here as they happen."
        minWidth={0}
        maxTableHeight={320}
      />
    </Card>
  );
};

interface TableHeadersDeps {
  onSelect: (uid: string) => void;
}

const getTableHeaders = ({
  onSelect,
}: TableHeadersDeps): TableHeader<StatusChange>[] => {
  return [
    {
      label: 'ID',
      render: (event) => (
        <Anchor
          component="button"
          ff="monospace"
          fz={12}
          onClick={() => onSelect(event.uid)}
        >
          {event.uid}
        </Anchor>
      ),
    },
    {
      label: 'To',
      render: (event) => (
        <Text size="xs" style={{ whiteSpace: 'nowrap' }}>
          {event.to}
        </Text>
      ),
    },
    {
      label: 'Text',
      render: (event) => (
        <Text size="xs" title={event.text} style={{ whiteSpace: 'nowrap' }}>
          {event.text.length > MAX_TEXT_CHARS
            ? `${event.text.slice(0, MAX_TEXT_CHARS)}…`
            : event.text}
        </Text>
      ),
    },
    {
      label: 'Status',
      render: (event) => <StatusBadge status={event.status} />,
    },
    {
      label: 'Last update',
      render: (event) => (
        <Text size="xs" c="dimmed">
          {formatTime(event.at)}
        </Text>
      ),
    },
  ];
};
