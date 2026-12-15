import { Grid, Stack, Title } from '@mantine/core';
import { useState } from 'react';
import { LiveFeedCard } from '../components/LiveFeedCard';
import { MessageDetailModal } from '../components/MessageDetailModal';
import { MessagesCard } from '../components/MessagesCard';
import { SendCard } from '../components/SendCard';
import { StatCards } from '../components/StatCards';
import { WebhookCard } from '../components/WebhookCard';

export const DashboardPage = () => {
  const [selectedUid, setSelectedUid] = useState<string | null>(null);

  return (
    <Stack gap="md">
      <div>
        <Title order={2} fz={22}>
          Dashboard
        </Title>
      </div>

      <StatCards />

      <Grid gap="md">
        <Grid.Col span={{ base: 12, lg: 7 }}>
          <Stack gap="md">
            <SendCard />
            <MessagesCard onSelect={setSelectedUid} />
          </Stack>
        </Grid.Col>

        <Grid.Col span={{ base: 12, lg: 5 }}>
          <Stack gap="md">
            <LiveFeedCard onSelect={setSelectedUid} />
            <WebhookCard />
          </Stack>
        </Grid.Col>
      </Grid>

      <MessageDetailModal
        uid={selectedUid}
        onClose={() => setSelectedUid(null)}
      />
    </Stack>
  );
};
