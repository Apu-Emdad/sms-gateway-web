import { Anchor, Card, Grid, Stack, Text, Title } from '@mantine/core';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import {
  CustomTable,
  type TableHeader,
} from '@/shared/components/ui/CustomTable';
import { formatDateTime, formatMoney } from '@/shared/utils/format';
import { dashboardApi } from '../api/dashboardApi';
import { LiveFeedCard } from '../components/LiveFeedCard';
import { MessageDetailCard } from '../components/MessageDetailCard';
import { EMPTY_FILTERS, MessagesFilters } from '../components/MessagesFilters';
import { SendCard } from '../components/SendCard';
import { StatCards } from '../components/StatCards';
import { StatusBadge } from '../components/StatusBadge';
import { WebhookCard } from '../components/WebhookCard';
import type { Message, MessagesFiltersState } from '../types';

export const DashboardPage = () => {
  const [filters, setFilters] = useState<MessagesFiltersState>(EMPTY_FILTERS);
  const [selectedUid, setSelectedUid] = useState<string | null>(null);

  const { data, refetch, isPending, error } = useQuery({
    queryKey: ['messages', filters],
    queryFn: () => dashboardApi.getMessages(filters),
    placeholderData: keepPreviousData,
  });

  const { items = [], total = 0 } = data ?? {};

  return (
    <Stack gap="md">
      <div>
        <Title order={2} fz={22}>
          Dashboard
        </Title>
        <Text c="dimmed">Balance, messages and live delivery status</Text>
      </div>

      <StatCards />

      <Grid gap="md">
        <Grid.Col span={{ base: 12, lg: 8 }}>
          <Stack gap="md">
            <SendCard />

            <Card withBorder padding="lg">
              <Title order={3} fz={16} mb="sm">
                Messages{' '}
                <Text span c="dimmed" fz={13}>
                  ({total.toLocaleString()})
                </Text>
              </Title>
              <Stack gap="sm">
                <MessagesFilters filters={filters} setFilters={setFilters} />
                <CustomTable
                  headers={getTableHeaders({ onSelect: setSelectedUid })}
                  rows={items}
                  isPending={isPending}
                  error={error}
                  onRetry={refetch}
                  emptyTitle="No messages match these filters"
                  emptyDescription="Change the status or dates, or send a test message above."
                  pagination={{
                    page: filters.page,
                    pageSize: filters.limit,
                    total,
                    onChange: (page) =>
                      setFilters((prev) => ({ ...prev, page })),
                  }}
                />
              </Stack>
            </Card>
          </Stack>
        </Grid.Col>

        <Grid.Col span={{ base: 12, lg: 4 }}>
          <Stack gap="md">
            <MessageDetailCard uid={selectedUid} />
            <LiveFeedCard onSelect={setSelectedUid} />
            <WebhookCard />
          </Stack>
        </Grid.Col>
      </Grid>
    </Stack>
  );
};

interface TableHeadersDeps {
  onSelect: (uid: string) => void;
}

const getTableHeaders = ({
  onSelect,
}: TableHeadersDeps): TableHeader<Message>[] => {
  return [
    {
      label: 'ID',
      render: (message) => (
        <Anchor
          component="button"
          ff="monospace"
          fz={12}
          onClick={() => onSelect(message.uid)}
        >
          {message.uid}
        </Anchor>
      ),
    },
    { label: 'To', render: (message) => message.to },
    {
      label: 'Text',
      render: (message) => (
        <Text size="sm" lineClamp={1} maw={220}>
          {message.text}
        </Text>
      ),
    },
    { label: 'Seg.', render: (message) => message.segments },
    { label: 'Price', render: (message) => formatMoney(message.price) },
    {
      label: 'Status',
      render: (message) => <StatusBadge status={message.status} />,
    },
    {
      label: 'Created',
      render: (message) => (
        <Text size="sm" c="dimmed">
          {formatDateTime(message.createdAt)}
        </Text>
      ),
    },
  ];
};
