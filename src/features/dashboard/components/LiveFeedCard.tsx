import {
  Alert,
  Anchor,
  Card,
  Group,
  Loader,
  ScrollArea,
  Stack,
  Text,
  Title,
} from '@mantine/core';
import { useAppSelector } from '@/app/store/hooks';
import { EmptyState } from '@/shared/components/ui/EmptyState';
import { formatTime } from '@/shared/utils/format';
import { StatusBadge } from './StatusBadge';

/** Status changes as they happen, from the live stream. */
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
      {connection === 'connecting' && events.length === 0 ? (
        <Stack align="center" gap="xs" py="lg">
          <Loader size="sm" />
          <Text size="sm" c="dimmed">
            Connecting to live updates…
          </Text>
        </Stack>
      ) : events.length === 0 ? (
        connection === 'live' && (
          <EmptyState
            title="Listening"
            description="Status changes appear here as they happen."
          />
        )
      ) : (
        <ScrollArea.Autosize mah={260}>
          {events.map((event, index) => (
            <Group
              key={`${event.uid}-${event.status}-${index}`}
              justify="space-between"
              py={6}
              wrap="nowrap"
              style={{
                borderBottom: '1px solid var(--mantine-color-default-border)',
              }}
            >
              <Anchor
                component="button"
                ff="monospace"
                fz={12}
                onClick={() => onSelect(event.uid)}
              >
                {event.uid}
              </Anchor>
              <StatusBadge status={event.status} />
              <Text size="xs" c="dimmed">
                {formatTime(event.at)}
              </Text>
            </Group>
          ))}
        </ScrollArea.Autosize>
      )}
    </Card>
  );
};
