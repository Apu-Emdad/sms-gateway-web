import { Card, SimpleGrid, Skeleton, Text } from '@mantine/core';
import { useQuery } from '@tanstack/react-query';
import { getErrorMessage } from '@/shared/api/interceptor';
import { ErrorState } from '@/shared/components/ui/ErrorState';
import { formatMoney } from '@/shared/utils/format';
import { dashboardApi } from '../api/dashboardApi';
import { MESSAGE_STATUSES, STATUS_LABEL } from '../utils/status';

const BALANCE_STYLE = { background: 'var(--app-gradient)', color: '#fff' };

/** The tenant's balance and a count of its messages in each status. */
export const StatCards = () => {
  const { data, isPending, error, refetch } = useQuery({
    queryKey: ['balance'],
    queryFn: dashboardApi.getBalance,
  });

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

  const stats = [
    { label: 'Balance', value: data && formatMoney(data.balance) },
    ...MESSAGE_STATUSES.map((status) => ({
      label: STATUS_LABEL[status],
      value: data?.counts[status].toLocaleString(),
    })),
  ];

  return (
    <SimpleGrid cols={{ base: 2, sm: 4 }} spacing="md">
      {stats.map((stat, index) => (
        <Card
          key={stat.label}
          withBorder={index !== 0}
          padding="md"
          style={index === 0 ? BALANCE_STYLE : {}}
        >
          <Text size="xs" c={index === 0 ? 'rgba(255,255,255,.8)' : 'dimmed'}>
            {stat.label}
          </Text>
          {isPending ? (
            <Skeleton h={28} w="70%" mt={6} opacity={index === 0 ? 0.4 : 1} />
          ) : (
            <Text fz={22} fw={500} mt={4}>
              {stat.value}
            </Text>
          )}
        </Card>
      ))}
    </SimpleGrid>
  );
};
