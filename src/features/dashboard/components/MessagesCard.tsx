import { Anchor, Card, Stack, Text, Title } from '@mantine/core';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import {
  CustomTable,
  type TableHeader,
} from '@/shared/components/ui/CustomTable';
import { formatDateTime, formatMoney } from '@/shared/utils/format';
import { dashboardApi } from '../api/dashboardApi';
import type { Message, MessagesFiltersState } from '../types';
import { EMPTY_FILTERS, MessagesFilters } from './MessagesFilters';
import { StatusBadge } from './StatusBadge';

export const MessagesCard = ({
  onSelect,
}: {
  onSelect: (uid: string) => void;
}) => {
  const [filters, setFilters] = useState<MessagesFiltersState>(EMPTY_FILTERS);

  const { data, refetch, isPending, error } = useQuery({
    queryKey: ['messages', filters],
    queryFn: () => dashboardApi.getMessages(filters),
    placeholderData: keepPreviousData,
  });

  const { items = [], total = 0 } = data ?? {};

  return (
    <Card withBorder padding="lg">
      <Title order={3} fz={16} mb="sm">
        Messages
        <Text span c="dimmed" fz={13}>
          ({total.toLocaleString()})
        </Text>
      </Title>
      <Stack gap="sm">
        <MessagesFilters filters={filters} setFilters={setFilters} />
        <CustomTable
          headers={getTableHeaders({ onSelect })}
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
            onChange: (page) => setFilters((prev) => ({ ...prev, page })),
          }}
        />
      </Stack>
    </Card>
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
