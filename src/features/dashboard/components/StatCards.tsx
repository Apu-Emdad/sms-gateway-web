import { Card, SimpleGrid, Skeleton, Text } from '@mantine/core';
import { useQuery } from '@tanstack/react-query';
import { getErrorMessage } from '@/shared/api/interceptor';
import { ErrorState } from '@/shared/components/ui/ErrorState';
import { formatMoney } from '@/shared/utils/format';
import { balanceQuery } from '../api/dashboardApi';
import { MESSAGE_STATUSES, STATUS_LABEL } from '../utils/status';

const BALANCE_STYLE = { background: 'var(--app-gradient)', color: '#fff' };

/** The tenant's balance and a count of its messages in each status. */
export const StatCards = () => {
  const { data, isPending, error, refetch } = useQuery(balanceQuery);

  if (error) {
    return (
      <Card withBorder>
        <ErrorState
          message={`Could not load the balance: ${getErrorMessage(error)}`}
          onRetry={refetch}
        />
      </Card>
    );
  }

  return (
    <SimpleGrid cols={{ base: 2, sm: 4 }} spacing="md">
      <Card padding="md" style={BALANCE_STYLE}>
        <Text size="xs" c="rgba(255,255,255,.8)">
          Balance
        </Text>
        <StatValue
          isPending={isPending}
          value={data && formatMoney(data.balance)}
        />
      </Card>
      {MESSAGE_STATUSES.map((status) => (
        <Card key={status} withBorder padding="md">
          <Text size="xs" c="dimmed">
            {STATUS_LABEL[status]}
          </Text>
          <StatValue
            isPending={isPending}
            value={data?.counts[status].toLocaleString()}
          />
        </Card>
      ))}
    </SimpleGrid>
  );
};

const StatValue = ({
  isPending,
  value,
}: {
  isPending: boolean;
  value?: string;
}) => {
  if (isPending) return <Skeleton h={28} w="70%" mt={6} opacity={0.6} />;
  return (
    <Text fz={22} fw={500} mt={4}>
      {value}
    </Text>
  );
};
