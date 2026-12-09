import { AppShell } from '@mantine/core';
import { useAppSelector } from '@/app/store/hooks';
import { DashboardPage } from '@/features/dashboard/pages/DashboardPage';
import { useStatusStream } from '@/features/dashboard/hooks/useStatusStream';
import { Header } from './Header';

/** One page: the header with the tenant picker, then the dashboard. */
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
        {/* A new tenant starts the page again: filters, forms and the open message reset */}
        <DashboardPage key={apiKey} />
      </AppShell.Main>
    </AppShell>
  );
};
