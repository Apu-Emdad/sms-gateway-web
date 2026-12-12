import { AppShell } from '@mantine/core';
import { useAppSelector } from '@/app/store/hooks';
import { DashboardPage } from '@/features/dashboard/pages/DashboardPage';
import { useStatusStream } from '@/features/dashboard/hooks/useStatusStream';
import { Header } from './Header';

export const AppLayout = () => {
  const apiKey = useAppSelector((state) => state.tenant.apiKey);
  useStatusStream();

  return (
    <AppShell
      header={{ height: 56 }}
      padding="lg"
      withBorder={false}
      styles={{ header: { background: 'var(--app-shell-bg)' } }}
    >
      <AppShell.Header>
        <Header />
      </AppShell.Header>
      <AppShell.Main>
        <DashboardPage key={apiKey} />
      </AppShell.Main>
    </AppShell>
  );
};
